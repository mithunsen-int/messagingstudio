import Papa, { ParseStepResult, ParseError, Parser } from 'papaparse';
import fs from 'fs';
import { MSISDN } from '../models/MSISDN';
import { broadcastProgress } from './websocketServer';
import path from 'path';

const PHONE_REGEX = /^[+]?[1-9]\d{1,14}$/;

export interface MsisdnProcessOptions {
  filePath: string;
  audienceId: string;
  batchSize?: number;
  onProgress?: (progress: {
    validCount: number;
    invalidCount: number;
    totalProcessed: number;
  }) => void;
}

export async function processMsisdnCsv({
  filePath,
  audienceId,
  batchSize = 1000,
  onProgress,
}: MsisdnProcessOptions): Promise<{ validCount: number; invalidCount: number }> {
  return new Promise((resolve, reject) => {
    const stats = { validCount: 0, invalidCount: 0 };
    let batch: any[] = [];
    let totalProcessed = 0;
    let lastProgressUpdate = Date.now();

    const fileStream = fs.createReadStream(filePath);

    Papa.parse(fileStream, {
      header: false,
      skipEmptyLines: true,
      step: async (results: ParseStepResult<any>, parser: Papa.Parser) => {
        try {
          const row = results.data;
          // Support both single-column and multi-column CSVs
          const number = (Array.isArray(row) ? row[0] : row)?.toString().trim();
          if (!number) return;

          if (PHONE_REGEX.test(number)) {
            batch.push(
              new MSISDN({
                audience: audienceId,
                number,
                country: undefined,
                rbm_enabled: undefined,
              })
            );
            stats.validCount++;
          } else {
            stats.invalidCount++;
          }
          totalProcessed++;

          // Emit progress every second or every batch
          const now = Date.now();
          if (now - lastProgressUpdate >= 1000 || batch.length >= batchSize) {
            if (onProgress) {
              onProgress({
                validCount: stats.validCount,
                invalidCount: stats.invalidCount,
                totalProcessed,
              });
            } else {
              broadcastProgress(audienceId, {
                status: 'processing',
                validCount: stats.validCount,
                invalidCount: stats.invalidCount,
                totalProcessed,
              });
            }
            lastProgressUpdate = now;
          }

          if (batch.length >= batchSize) {
            parser.pause();
            try {
              await MSISDN.insertMany(batch, { ordered: false });
            } catch (err) {
              console.error('Error inserting batch:', err);
              reject(err);
            }
            batch = [];
            parser.resume();
          }
        } catch (err) {
          reject(err);
        }
      },
      complete: async () => {
        try {
          if (batch.length > 0) {
            try {
              await MSISDN.insertMany(batch, { ordered: false });
            } catch (err) {
              console.error('Error inserting final batch:', err);
              reject(err);
            }
          }
          try {
            fs.unlink(filePath, () => {});
          } catch (err) {
            console.warn(`Failed to delete file ${path.basename(filePath)}:`, err);
          }
          resolve(stats);
        } catch (err) {
          reject(err);
        }
      },
    });
  });
} 