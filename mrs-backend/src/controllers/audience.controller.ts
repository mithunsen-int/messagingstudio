import { Request, Response } from "express";
import path from "path";
import { Audience } from "../models/Audience";
import { MSISDN } from "../models/MSISDN";

import { existsSync, mkdir } from "fs";
import { Types } from "mongoose";
import { updateCapabilityServer } from "../lib/audianceCSVProcesser";
import { broadcastProgress } from "../lib/websocketServer";
import { Agent } from "../models/Agent";
import {
  AudienceSetupResponse,
  AudienceStatsResponse,
  AudienceValidationResult,
  AuthenticatedRequest,
  CreateManualAudienceRequestBody,
  CreatePreviousListAudienceRequestBody,
  DeleteMsisdnsRequest,
  DeleteMsisdnsResponse,
  MSISDNQueryParams,
  MSISDN as MSISDNType,
  PreviousListItem,
} from "../types/controllers.types";
import { processCsv, processTxt, processXlsx } from "../utils/fileParser";
import { validateAndDeduplicate } from "../utils/validator";

interface ErrorResponse {
  message: string;
  details?: string;
  error?: string;
}

interface CreateAudienceRequestBody {
  numbers: Array<{
    number: string;
    country: string;
    rbm_enabled?: boolean;
  }>;
  name?: string;
}

export const getAllAudience = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const audiences = await Audience.find(
      { user: req.user },
      { _id: 1, name: 1 }
    );
    return res.status(200).json(audiences);
  } catch (error) {
    console.error("Error fetching audiences:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const createAudience = async (
  req: Request<unknown, unknown, CreateAudienceRequestBody>,
  res: Response
): Promise<Response> => {
  try {
    const { numbers, name } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
      return res.status(400).json({
        message: "Valid phone numbers array is required",
      } as ErrorResponse);
    }

    // Create audience first
    const audience = new Audience({
      name: name || "Audience Group",
      user: req.user,
    });

    const savedAudience = await audience.save();

    // Create MSISDN entries for each number
    const msisdns = numbers.map(
      (number) =>
        new MSISDN({
          audience: savedAudience._id,
          number: number.number,
          country: number.country || undefined,
          rbm_enabled: number.rbm_enabled || undefined,
        })
    );

    // Save all MSISDN entries
    (await MSISDN.insertMany(msisdns)) as Array<typeof MSISDN>;

    // Return the audience with populated numbers
    const populatedAudience = await Audience.findById(savedAudience._id);

    // // const populatedAudience = await Audience.findById(savedAudience._id).populate({
    // // 	path: 'numbers',
    // // 	select: 'number country rbm_enabled',
    // // 	strictPopulate: false
    // 	});

    return res.status(201).json(populatedAudience);
  } catch (error) {
    console.error("Error creating audience:", error);

    // Check for validation errors
    if (error instanceof Error && error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation error",
        details: error.message,
      });
    }

    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getAudienceById = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ message: "Audience ID is required" } as ErrorResponse);
    }

    // Find audience by ID and ensure it belongs to the current user
    const audience = await Audience.findOne({ _id: id, user: req.user });

    if (!audience) {
      return res
        .status(404)
        .json({ message: "Audience not found" } as ErrorResponse);
    }

    return res.status(200).json(audience);
  } catch (error) {
    console.error("Error fetching audience:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

const buildMSISDNFilter = (audienceId: string, params: MSISDNQueryParams) => {
  const baseFilter: any = { audience: audienceId };

  // Apply filter conditions
  switch (params.filter) {
    case "rbm":
      baseFilter.rbm_enabled = true;
      break;
    case "non-rbm":
      baseFilter.rbm_enabled = false;
      break;
    case "country":
      if (params.country) {
        baseFilter.country = params.country.toUpperCase();
      }
      break;
  }

  // Apply search filter (search in phone numbers)
  if (params.search) {
    baseFilter.number = {
      $regex: params.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), // Escape regex special chars
      $options: "i",
    };
  }

  return baseFilter;
};

// Build sort options
const buildSortOptions = (params: MSISDNQueryParams) => {
  const sortField = params.sort || "createdAt";
  const sortOrder = params.order === "desc" ? -1 : 1;

  const validSortFields = [
    "number",
    "country",
    "rbm_enabled",
    "createdAt",
    "updatedAt",
  ];
  const field = validSortFields.includes(sortField) ? sortField : "createdAt";

  return { [field]: sortOrder };
};

export const getMSISDNByAudienceId = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const queryParams = req.query as MSISDNQueryParams;

    // Parse and validate pagination parameters
    const limit = Math.min(
      Math.max(parseInt(String(queryParams.limit)) || 20, 1),
      100
    ); // Max 100 items
    const page = Math.max(parseInt(String(queryParams.page)) || 1, 1);
    const skip = (page - 1) * limit;

    // Validate required parameters
    if (!id) {
      return res.status(400).json({
        message: "Valid Audience ID is required",
      } as any);
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      } as any);
    }

    // Validate filter parameters
    if (
      queryParams.filter &&
      !["rbm", "non-rbm", "country"].includes(queryParams.filter)
    ) {
      return res.status(400).json({
        message: "Invalid filter. Must be 'rbm', 'non-rbm', or 'country'",
      } as any);
    }

    if (queryParams.filter === "country" && !queryParams.country) {
      return res.status(400).json({
        message: "Country parameter is required when using country filter",
      } as any);
    }

    // Verify audience exists and belongs to user
    const audience = await Audience.findOne({
      _id: id,
      user: req.user,
    })
      .lean()
      .select("_id");

    if (!audience) {
      return res.status(404).json({
        message: "Audience not found or access denied",
      } as any);
    }

    // Build filter and sort options
    const filter = buildMSISDNFilter(id, queryParams);
    const sortOptions = buildSortOptions(queryParams);

    // Execute queries in parallel
    const [msisdns, total] = await Promise.all([
      MSISDN.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .lean()
        .select("-__v") // Exclude version field
        .exec(),
      MSISDN.countDocuments(filter),
    ]);

    // Transform data: rename _id to id (keeping original format)
    msisdns.forEach((msisdn: any) => {
      msisdn.id = msisdn._id;
      delete msisdn._id;
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return res.status(200).json({
      data: msisdns,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    });
  } catch (error) {
    console.error("Error fetching MSISDNs:", error);

    // Handle specific errors
    if (error instanceof Error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          message: "Invalid Audience ID format",
        } as any);
      }

      if (error.name === "ValidationError") {
        return res.status(400).json({
          message: "Invalid query parameters",
          error:
            process.env.NODE_ENV === "development" ? error.message : undefined,
        } as any);
      }
    }

    return res.status(500).json({
      message: "Internal server error",
      error:
        process.env.NODE_ENV === "development"
          ? (error as Error).message
          : undefined,
    } as any);
  }
};

export const deleteAudience = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ message: "Audience ID is required" } as ErrorResponse);
    }

    // Find audience by ID and ensure it belongs to the current user
    const audience = await Audience.findOne({ _id: id, user: req.user });

    if (!audience) {
      return res
        .status(404)
        .json({ message: "Audience not found" } as ErrorResponse);
    }

    //remove linked msisdns
    await MSISDN.deleteMany({ audience: id });

    await audience.deleteOne();

    return res.status(200).json({ message: "Audience deleted successfully" });
  } catch (error) {
    console.error("Error deleting audience:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

/**
 * Validate phone numbers format
 */
const validatePhoneNumbers = (numbers: string[]): AudienceValidationResult => {
  const phoneRegex = /^[+]?[1-9]\d{1,14}$/; // Basic international phone number format

  const validNumbers: string[] = [];
  const invalidNumbers: string[] = [];

  numbers.forEach((number) => {
    const cleanNumber = number.replace(/\s+/g, "");
    if (phoneRegex.test(cleanNumber)) {
      validNumbers.push(cleanNumber);
    } else {
      invalidNumbers.push(number);
    }
  });

  return {
    validNumbers,
    invalidNumbers,
    totalCount: numbers.length,
    validCount: validNumbers.length,
    invalidCount: invalidNumbers.length,
  };
};

/**
 * Create audience from manual number entry
 * POST /api/audience/manual-upload
 */
export const createManualAudience = async (
  req: Request<unknown, unknown, CreateManualAudienceRequestBody>,
  res: Response<AudienceSetupResponse | ErrorResponse>
): Promise<Response> => {
  try {
    const { numbers, name, type, agentId } = req.body;

    if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
      return res.status(400).json({
        message: "Valid phone numbers array is required",
      } as ErrorResponse);
    }

    if (type !== "upload") {
      return res.status(400).json({
        message: "Invalid type for manual upload",
      } as ErrorResponse);
    }

    // Validate phone numbers
    const validation = validatePhoneNumbers(numbers);

    if (validation.validCount === 0) {
      return res.status(400).json({
        message: "No valid phone numbers found",
        details: `${validation.invalidCount} invalid numbers provided`,
      } as ErrorResponse);
    }

    // Create audience
    const audience = new Audience({
      name: name ?? "Manual Audience Group",
      user: req.user,
      status: "processing",
    });

    const savedAudience = await audience.save();

    // Create MSISDN entries for valid numbers
    const msisdns = validation.validNumbers.map(
      (number) =>
        new MSISDN({
          audience: savedAudience._id,
          number: number,
          country: undefined, // Could be enhanced to detect country from number
          rbm_enabled: undefined,
        })
    );

    await MSISDN.insertMany(msisdns);

    let agentIdReq = "";
    const agent = await Agent.findOne({ _id: agentId, user: req.user });
    if (agent) {
      agentIdReq = agent.agent_id;
    } else {
      agentIdReq = agentId;
    }

    updateCapabilityServer(savedAudience._id.toString(), agentIdReq)
      .then(() => {
        console.log(
          `Capability server updated for audience ${savedAudience._id}`
        );

        savedAudience.status = "completed";
        savedAudience.save();
      })
      .catch((error) => {
        console.error("Error updating capability server:", error);
      });

    return res.status(201).json({
      success: true,
      audienceId: savedAudience._id.toString(),
      message: `${validation.validCount} numbers added successfully${
        validation.invalidCount > 0
          ? `. ${validation.invalidCount} invalid numbers were skipped.`
          : "."
      }`,
      count: validation.validCount,
    } as AudienceSetupResponse);
  } catch (error) {
    console.error("Error creating manual audience:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

/**
 * Create audience from previous list
 * POST /api/audience/previous-list
 */
export const createAudienceFromPrevious = async (
  req: Request<unknown, unknown, CreatePreviousListAudienceRequestBody>,
  res: Response<AudienceSetupResponse | ErrorResponse>
): Promise<Response> => {
  try {
    const { previousListId, name, type, agentId } = req.body;

    if (!previousListId) {
      return res.status(400).json({
        message: "Previous list ID is required",
      } as ErrorResponse);
    }

    if (type !== "previous") {
      return res.status(400).json({
        message: "Invalid type for previous list selection",
      } as ErrorResponse);
    }

    // Find the previous audience and ensure it belongs to the current user
    const previousAudience = await Audience.findOne({
      _id: previousListId,
      user: req.user,
    });

    if (!previousAudience) {
      return res.status(404).json({
        message: "Previous audience list not found",
      } as ErrorResponse);
    }

    // Get all MSISDNs from the previous audience
    const previousMSISDNs = await MSISDN.find({
      audience: previousListId,
    });

    if (previousMSISDNs.length === 0) {
      return res.status(400).json({
        message: "Previous audience list is empty",
      } as ErrorResponse);
    }

    // Create new audience
    const newAudience = new Audience({
      name: name || `Copy of ${previousAudience.name}`,
      user: req.user,
      status: "processing",
    });

    const savedAudience = await newAudience.save();

    // Copy MSISDNs to new audience
    const newMSISDNs = previousMSISDNs.map(
      (msisdn: MSISDNType) =>
        new MSISDN({
          audience: savedAudience._id,
          number: msisdn.number,
          country: msisdn.country,
          rbm_enabled: msisdn.rbm_enabled,
        })
    );

    await MSISDN.insertMany(newMSISDNs);

    let agentIdReq = "";
    const agent = await Agent.findOne({ _id: agentId, user: req.user });
    if (agent) {
      agentIdReq = agent.agent_id;
    } else {
      agentIdReq = agentId;
    }

    // Update capability server for the new audience
    updateCapabilityServer(savedAudience._id.toString(), agentIdReq)
      .then(() => {
        console.log(
          `Capability server updated for new audience ${savedAudience._id}`
        );

        savedAudience.status = "completed";
        savedAudience.save();
      })
      .catch((error) => {
        console.error("Error updating capability server:", error);
      });

    return res.status(201).json({
      success: true,
      audienceId: savedAudience._id.toString(),
      message: `Previous list loaded successfully. ${previousMSISDNs.length} numbers copied.`,
      count: previousMSISDNs.length,
    } as AudienceSetupResponse);
  } catch (error) {
    console.error("Error creating audience from previous list:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

/**
 * Get previous audience lists for the current user
 * GET /api/audience/previous-lists
 */
export const getPreviousLists = async (
  req: AuthenticatedRequest,
  res: Response<PreviousListItem[] | ErrorResponse>
): Promise<Response> => {
  try {
    const audiences = await Audience.find({
      user: req.user,
      status: { $in: ["completed", "processing"] },
    }).sort({ createdAt: -1 });

    const previousLists: PreviousListItem[] = await Promise.all(
      audiences.map(async (audience: typeof Audience.prototype) => {
        const count = await MSISDN.countDocuments({ audience: audience._id });
        return {
          id: audience._id.toString(),
          name: audience.name,
          count: count,
          createdAt:
            audience.createdAt?.toISOString() || new Date().toISOString(),
          status: audience.status,
        };
      })
    );

    return res.status(200).json(previousLists);
  } catch (error) {
    console.error("Error fetching previous lists:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

/**
 * Enhanced file upload with better response format
 * POST /api/audience/upload-file
 */
export const createAudienceFromFile = async (req: Request, res: Response) => {
  try {
    let file = req.files?.file || req.file;
    if (Array.isArray(file)) file = file[0];
    if (!file) {
      return res.status(400).json({ error: "No file uploaded." });
    }
    const getFileName = (f: any) => f?.name || f?.originalname || "";
    const ext = path.extname(getFileName(file)).toLowerCase();
    let tempPath = (file as any).tempFilePath || (file as any).path;
    if (!tempPath) {
      const basePath = path.resolve("./tmp");
      if (!existsSync(basePath)) {
        await new Promise<void>((resolve, reject) => {
          mkdir(basePath, { recursive: true }, (err) => {
            if (err) return reject(err);
            resolve();
          });
        });
      }
      const base = path.basename(getFileName(file), ext);
      const fileName = `${base}_${Math.floor(Math.random() * 1e6)}${ext}`;
      tempPath = path.join(basePath, fileName);
      await (file as any).mv(tempPath);
    }
    const audienceName = req.body.name || "Audience Group (from File)";
    const agentIdReq = req.body.agentId || "";
    const agent = await Agent.findOne({ _id: agentIdReq, user: req.user });
    if (!agent) {
      return res
        .status(404)
        .json({ message: "Agent not found" } as ErrorResponse);
    }
    const agentId = agent.agent_id;

    const user = req.user;
    const AudienceModel = Audience;
    const MSISDNModel = MSISDN;
    // 1. Create Audience
    const audience = new AudienceModel({
      name: audienceName,
      user: user,
      status: "processing",
    });
    await audience.save();
    // 2. Respond immediately
    res.status(201).json({
      message:
        "Audience import started. Processing will continue in background.",
      audienceId: audience._id,
    });
    // 3. Start async processing (do not await)
    (async () => {
      try {
        let rawNumbers: string[] = [];
        switch (ext) {
          case ".csv":
            rawNumbers = await processCsv(tempPath);
            break;
          case ".xls":
          case ".xlsx":
            rawNumbers = await processXlsx(tempPath);
            break;
          case ".txt":
            rawNumbers = await processTxt(tempPath);
            break;
          default:
            // Broadcast error
            broadcastProgress(audience._id.toString(), {
              status: "error",
              error: "Unsupported file type.",
            });
            await AudienceModel.findByIdAndUpdate(audience._id, {
              status: "error",
            });
            return;
        }
        const { validNumbers, invalidNumbers } =
          validateAndDeduplicate(rawNumbers);

        // Save MSISDNs in batches
        const BATCH_SIZE = 1000;
        let inserted = 0;
        let batch: any[] = [];
        for (const number of validNumbers) {
          batch.push(
            new MSISDNModel({
              audience: audience._id,
              number,
              country: undefined,
              rbm_enabled: undefined,
            })
          );
          if (batch.length >= BATCH_SIZE) {
            await MSISDNModel.insertMany(batch, { ordered: false });
            inserted += batch.length;
            batch = [];
            broadcastProgress(audience._id.toString(), {
              status: "processing",
              validCount: inserted,
              invalidCount: invalidNumbers.length,
              totalProcessed: inserted + invalidNumbers.length,
            });
          }
        }
        if (batch.length > 0) {
          await MSISDNModel.insertMany(batch, { ordered: false });
          inserted += batch.length;
          broadcastProgress(audience._id.toString(), {
            status: "processing",
            validCount: inserted,
            invalidCount: invalidNumbers.length,
            totalProcessed: inserted + invalidNumbers.length,
          });
        }
        // Update Audience status to completed
        await AudienceModel.findByIdAndUpdate(audience._id, {
          status: "completed",
          validCount: inserted,
          invalidCount: invalidNumbers.length,
        });
        // Optionally update capability server
        if (typeof updateCapabilityServer === "function" && agentId) {
          let agentIdReq = "";
          const agent = await Agent.findOne({ _id: agentId, user: req.user });
          if (agent) {
            agentIdReq = agent.agent_id;
          } else {
            agentIdReq = agentId;
          }

          updateCapabilityServer(audience._id.toString(), agentIdReq).catch(
            (err: any) => {
              console.error("Capability server update failed:", err);
            }
          );
        }
        // Final progress broadcast
        broadcastProgress(audience._id.toString(), {
          status: "completed",
          validCount: inserted,
          invalidCount: invalidNumbers.length,
          totalProcessed: inserted + invalidNumbers.length,
          sampleInvalids: invalidNumbers.slice(0, 5),
        });
      } catch (err) {
        console.error("Async audience import error:", err);
        await AudienceModel.findByIdAndUpdate(audience._id, {
          status: "error",
        });
        broadcastProgress(audience._id.toString(), {
          status: "error",
          error: "Internal server error during import.",
        });
      }
    })();
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get audience processing status
 * GET /api/audience/:id/status
 */
export const getAudienceStatus = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Audience ID is required",
      } as ErrorResponse);
    }

    const audience = await Audience.findOne({
      _id: id,
      user: req.user,
    });

    if (!audience) {
      return res.status(404).json({
        message: "Audience not found",
      } as ErrorResponse);
    }

    const count = await MSISDN.countDocuments({ audience: id });

    return res.status(200).json({
      id: audience._id,
      name: audience.name,
      status: audience.status,
      count: count,
      createdAt: audience.createdAt,
      updatedAt: audience.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching audience status:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const deleteMsisdnsFromAudience = async (
  req: Request<unknown, unknown, DeleteMsisdnsRequest>,
  res: Response
): Promise<Response<DeleteMsisdnsResponse | ErrorResponse>> => {
  try {
    const { audienceId, msisdns } = req.body;

    console.log("Deleting MSISDNs from audience:");

    if (!audienceId || !Array.isArray(msisdns) || msisdns.length === 0) {
      return res.status(400).json({
        message: "Audience ID and valid MSISDNs array are required",
      } as ErrorResponse);
    }

    // Find the audience
    const audience = await Audience.findOne({
      _id: audienceId,
      user: req.user,
    });

    if (!audience) {
      return res.status(404).json({
        message: "Audience not found",
      } as ErrorResponse);
    }

    // Delete specified MSISDNs
    const result = await MSISDN.deleteMany({
      audience: audienceId,
      number: { $in: msisdns },
    });

    return res.status(200).json({
      success: true,
      deletedCount: result.deletedCount,
      message: `${result.deletedCount} MSISDNs deleted successfully`,
    });
  } catch (error) {
    console.error("Error deleting MSISDNs:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const getMSISDNCountByAudienceId = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Audience ID is required",
      } as ErrorResponse);
    }

    // Find audience by ID and ensure it belongs to the current user
    const audience = await Audience.findOne({ _id: id, user: req.user });

    if (!audience) {
      return res.status(404).json({
        message: "Audience not found",
      } as ErrorResponse);
    }

    const count = await MSISDN.countDocuments({ audience: id });

    return res.status(200).json({ count });
  } catch (error) {
    console.error("Error fetching MSISDN count:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const getMSISDNSearchByAudienceId = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const { query } = req;

    if (!id) {
      return res.status(400).json({
        message: "Audience ID is required",
      } as ErrorResponse);
    }

    // Find audience by ID and ensure it belongs to the current user
    const audience = await Audience.findOne({ _id: id, user: req.user });

    if (!audience) {
      return res.status(404).json({
        message: "Audience not found",
      } as ErrorResponse);
    }

    // Build search query
    const searchQuery = {
      audience: id,
      ...(query.name && { name: { $regex: query.name, $options: "i" } }),
      ...(query.number && { number: { $regex: query.number, $options: "i" } }),
    };

    const msisdns = await MSISDN.find(searchQuery);

    return res.status(200).json(msisdns);
  } catch (error) {
    console.error("Error fetching MSISDNs:", error);
    return res.status(500).json({
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const getAudienceStatsByAudienceId = async (
  req: AuthenticatedRequest,
  res: Response<AudienceStatsResponse | ErrorResponse>
): Promise<Response<AudienceStatsResponse | ErrorResponse>> => {
  try {
    const { id } = req.params;

    // Validate input
    if (!id) {
      return res.status(400).json({
        message: "Valid Audience ID is required",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    // Use aggregation pipeline for better performance
    const [audienceStats] = await Audience.aggregate([
      {
        $match: {
          _id: new Types.ObjectId(id),
          user: new Types.ObjectId(req.user._id.toString()),
        },
      },
      {
        $lookup: {
          from: "msisdns",
          localField: "_id",
          foreignField: "audience",
          as: "numbers",
        },
      },
      {
        $project: {
          _id: 1,
          totalNumbers: { $size: "$numbers" },
          rbmEnabledNumbers: {
            $size: {
              $filter: {
                input: "$numbers",
                cond: { $eq: ["$$this.rbm_enabled", true] },
              },
            },
          },
          countries: {
            $setUnion: ["$numbers.country", []],
          },
        },
      },
      {
        $addFields: {
          nonRbmEnabledNumbers: {
            $subtract: ["$totalNumbers", "$rbmEnabledNumbers"],
          },
        },
      },
    ]);

    if (!audienceStats) {
      return res.status(404).json({
        message: "Audience not found or access denied",
      });
    }

    const response: AudienceStatsResponse = {
      id: audienceStats._id.toString(),
      rbmEnabledNumbers: audienceStats.rbmEnabledNumbers,
      nonRbmEnabledNumbers: audienceStats.nonRbmEnabledNumbers,
      totalNumbers: audienceStats.totalNumbers,
      countries: audienceStats.countries.filter(Boolean),
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching audience stats:", error);

    if (error instanceof Error && error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Audience ID format",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
      error:
        process.env.NODE_ENV === "development"
          ? (error as Error).message
          : undefined,
    });
  }
};
