import { Readable } from "stream";
import { createInterface } from "readline";
import * as fs from "fs/promises";
import path from "path";
import { MSISDN } from "../models/MSISDN";
import { Audience } from "../models/Audience";
import type { User } from "../models/userModel";
import { broadcastProgress } from "./websocketServer";
import { Campaign } from "../models/Campaign";
import { Agent } from "../models/Agent";
import { processMsisdnCsv } from "./msisdnProcessor";

const PHONE_REGEX = /^[+]?[1-9]\d{1,14}$/;

const processCsvData = async (
  filePath: string,
  audienceId: string,
  batchSize = 1000
): Promise<{ validCount: number; invalidCount: number }> => {
  const stats = { validCount: 0, invalidCount: 0 };
  let batch: any[] = [];
  let lastProgressUpdate = Date.now();

  const fileContent = await fs.readFile(filePath, "utf-8");
  const fileStream = createInterface({
    input: Readable.from(fileContent),
    crlfDelay: Infinity,
  });

  for await (const line of fileStream) {
    const number = line.trim();
    if (!number) continue;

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

    // Emit progress every second
    const now = Date.now();
    if (now - lastProgressUpdate >= 1000) {
      broadcastProgress(audienceId, {
        status: "processing",
        validCount: stats.validCount,
        invalidCount: stats.invalidCount,
        totalProcessed: stats.validCount + stats.invalidCount,
      });
      lastProgressUpdate = now;
    }

    if (batch.length >= batchSize) {
      try {
        await MSISDN.insertMany(batch, { ordered: false });
      } catch (err) {
        console.error("Error inserting batch:", err);
      }
      batch = [];
    }
  }

  if (batch.length > 0) {
    try {
      await MSISDN.insertMany(batch, { ordered: false });
    } catch (err) {
      console.error("Error inserting final batch:", err);
    }
  }
  try {
    await fs.unlink(filePath);
  } catch (err) {
    console.warn(`Failed to delete file ${path.basename(filePath)}:`, err);
  }

  return stats;
};

const processAudienceFromFile = async (
  filePath: string,
  audienceName: string,
  user: typeof User,
  audience: typeof Audience,
  agentId: string
): Promise<string> => {
  console.log(`Processing file: ${filePath}`);

  const audienceId = audience._id.toString();
  // Start processing in background
  processMsisdnCsv({
    filePath,
    audienceId,
    batchSize: 1000,
    onProgress: (progress) => {
      broadcastProgress(audienceId, {
        status: "processing",
        validCount: progress.validCount,
        invalidCount: progress.invalidCount,
        totalProcessed: progress.validCount + progress.invalidCount,
      });
    },
  })
    .then(async (stats) => {
      await Audience.findByIdAndUpdate(audience._id, {
        status: "completed",
        validCount: stats.validCount,
        invalidCount: stats.invalidCount,
      });

      const agentData = await Agent.findById(agentId);
      if (!agentData) {
        throw new Error("Agent not found");
      }
      try {
        const capabilityStats = await updateCapabilityServer(
          audienceId,
          agentData.agent_id
        );
        if ("error" in capabilityStats && capabilityStats.error) {
          console.error(
            "Error updating capability server:",
            capabilityStats.error
          );
          throw new Error(capabilityStats.error.message);
        }
        console.log("Capability server updated successfully:", capabilityStats);
      } catch (error) {
        console.error("Failed to update capability server:", error);
        throw error;
      }

      // Send final progress update
      broadcastProgress(audienceId, {
        status: "completed",
        validCount: stats.validCount,
        invalidCount: stats.invalidCount,
        totalProcessed: stats.validCount + stats.invalidCount,
      });
    })
    .catch(async (error) => {
      console.error("Error processing CSV:", error);
      await Audience.findByIdAndUpdate(audience._id, { status: "error" });
      broadcastProgress(audience._id.toString(), {
        status: "error",
        error: error.message,
      });
    });

  return audience._id.toString();
};

const updateCapabilityServer = async (
  audienceId: string,
  agentId: string
): Promise<
  | {
      numberOfMsisdnsInAudience: number;
      validMsisdnsToScan: number;
      RBMEnabledMsisdns: number;
    }
  | {
      error: {
        code: number;
        message: string;
        errorMessage?: string;
        status?: string;
      } | null;
    }
> => {

  if(process.env.NODE_ENV === "development"){
    return {
      numberOfMsisdnsInAudience: 0,
      validMsisdnsToScan: 0,
      RBMEnabledMsisdns: 0,
    };
  }
  console.log(
    `Updating capability server for audience ${audienceId} and agent ${agentId}`
  );
  const serverUrl = process.env.CAPABILITY_SERVER_URL;
  if (!serverUrl) {
    console.error("CAPABILITY_SERVER_URL is not set in environment variables.");
    return {
      error: {
        code: 500,
        message: "CAPABILITY_SERVER_URL is not set in environment variables.",
        status: "ERROR",
      },
    };
  }
  try {
    const response = await fetch(`${serverUrl}/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ audienceId, agentId }),
    });
    if (!response.ok) {
      throw new Error(
        `Failed to update capability server: ${response.statusText}`
      );
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating capability server:", error);
    throw error;
  }
};

export { processCsvData, processAudienceFromFile, updateCapabilityServer };
