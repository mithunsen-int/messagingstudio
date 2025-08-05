import Queue from 'bull';
import fs from 'fs';
import csv from 'csv-parser';
import { Audience } from '../models/Audience';
import { MSISDN } from '../models/MSISDN';

const audienceCSVQueue = new Queue('audience-csv-processing', process.env.REDIS_URL || 'redis://localhost:6379', {
  settings: {
    stalledInterval: 60 * 1000, // Check for stalled jobs every 60 seconds
    maxStalledCount: 1, // Only retry once if stalled
  },
  defaultJobOptions: {
    removeOnComplete: 10, // Keep only last 10 completed jobs
    removeOnFail: 50, // Keep last 50 failed jobs for debugging
    attempts: 2, // Retry failed jobs once
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    // Increase job timeout for large files
    timeout: 30 * 60 * 1000, // 30 minutes timeout
  }
});

const BATCH_SIZE = 1000;
const HIGH_WATER_MARK = 16 * 1024; // 16KB buffer to control memory usage
const PROGRESS_REPORT_INTERVAL = 10000; // Report progress every 10k records

audienceCSVQueue.process(async (job: any) => {
  console.log('Processing audience CSV job:', job.data);
  
  const { audienceId, filePath, audienceName, userId } = job.data;
  let totalProcessed = 0;
  let msisdnBatch: any[] = [];
  let isProcessing = false;
  let lastProgressReport = 0;

  // Set initial progress
  await job.progress(0);

  try {
    // Process CSV with controlled streaming
    await new Promise<void>((resolve, reject) => {
      const readStream = fs.createReadStream(filePath, { 
        highWaterMark: HIGH_WATER_MARK 
      });
      
      let hasError = false;
      let isPaused = false;

      const csvStream = csv({ 
        headers: false, 
        skipLines: 0,
        strict: true // Process one row at a time
      });

      readStream
        .pipe(csvStream)
        .on('data', async (rowArray: string[]) => {
          if (hasError || isProcessing) {
            return;
          }

          const number = rowArray[0]?.trim();
          if (!number) return;

          const msisdnData: any = {
            audience: audienceId,
            number: number,
          };

          if (rowArray.length > 1 && rowArray[1]?.trim()) {
            msisdnData.country = rowArray[1].trim();
          }

          if (rowArray.length > 2 && rowArray[2]?.trim()) {
            const rbmEnabledStr = rowArray[2].trim().toLowerCase();
            msisdnData.rbm_enabled = ['true', '1', 'yes'].includes(rbmEnabledStr);
          }

          msisdnBatch.push(msisdnData);

          // Process batch when it reaches BATCH_SIZE
          if (msisdnBatch.length >= BATCH_SIZE) {
            if (!isPaused) {
              isPaused = true;
              csvStream.pause();
            }
            
            isProcessing = true;
            
            try {
              // Create a copy of the batch and clear the original immediately
              const batchToProcess = [...msisdnBatch];
              msisdnBatch = []; // Clear immediately to free memory
              
              await MSISDN.insertMany(batchToProcess, { ordered: false });
              totalProcessed += batchToProcess.length;
              
              // Report progress to prevent stalling
              if (totalProcessed - lastProgressReport >= PROGRESS_REPORT_INTERVAL) {
                await job.progress({
                  processed: totalProcessed,
                  message: `Processed ${totalProcessed} records`
                });
                lastProgressReport = totalProcessed;
                console.log(`Progress: ${totalProcessed} records processed for audience ${audienceId}`);
              }
              
              // Clear the processed batch from memory
              batchToProcess.length = 0;
              
            } catch (insertError: any) {
              console.warn('Batch insert error:', insertError.message);
              if (insertError.writeErrors) {
                const successfulInserts = BATCH_SIZE - insertError.writeErrors.length;
                totalProcessed += successfulInserts;
              }
            }
            
            isProcessing = false;
            
            if (isPaused) {
              isPaused = false;
              csvStream.resume();
            }
            
            // Force garbage collection hint
            if (global.gc) {
              global.gc();
            }
          }
        })
        .on('end', async () => {
          if (hasError) return;
          
          try {
            // Process remaining records in the final batch
            if (msisdnBatch.length > 0) {
              await MSISDN.insertMany([...msisdnBatch], { ordered: false });
              totalProcessed += msisdnBatch.length;
              msisdnBatch = []; // Clear the batch
            }
            
            // Final progress report
            await job.progress({
              processed: totalProcessed,
              message: `Completed processing ${totalProcessed} records`
            });
            
            resolve();
          } catch (finalError) {
            console.error('Final batch error:', finalError);
            reject(finalError);
          }
        })
        .on('error', (streamError: Error) => {
          hasError = true;
          console.error('Stream error:', streamError);
          reject(streamError);
        });

      // Handle backpressure
      csvStream.on('drain', () => {
        if (isPaused && !isProcessing) {
          isPaused = false;
          csvStream.resume();
        }
      });
    });

    // Finalize audience
    await Audience.findByIdAndUpdate(
      audienceId,
      { name: audienceName, status: 'active' },
      { new: true }
    );

    // Cleanup file
    await fs.promises.unlink(filePath);
    
    console.log(`Audience ${audienceId} processed successfully with ${totalProcessed} records.`);
    
    // Mark job as 100% complete
    await job.progress(100);
    
  } catch (error: any) {
    console.error('Error processing audience CSV job:', error);
    
    try {
      await Audience.findByIdAndUpdate(audienceId, { status: 'failed' });
    } catch (updateError) {
      console.error('Failed to update audience status:', updateError);
    }
    
    try {
      await fs.promises.unlink(filePath);
    } catch (unlinkError) {
      console.error('Failed to cleanup file:', unlinkError);
    }
    
    throw error; // Re-throw to mark job as failed
  }
});

// Configure queue event handlers
audienceCSVQueue.on('stalled', (job) => {
  console.log(`Job ${job.id} stalled - may be processing large file. Current progress:`, job.progress());
});

audienceCSVQueue.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed:`, err.message);
});

audienceCSVQueue.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed successfully`);
});

audienceCSVQueue.on('progress', (job, progress) => {
  if (typeof progress === 'object' && progress.processed) {
    console.log(`Job ${job.id} progress: ${progress.processed} records - ${progress.message}`);
  }
});

export default audienceCSVQueue;