import { Request, Response } from "express";
import { error, success } from "../lib/responseHandler";
import { Agent } from "../models/Agent";
import { Audience } from "../models/Audience";
import { Campaign } from "../models/Campaign";
import { Design } from "../models/Design";
import { Edge } from "../models/Edge";
import { Flow } from "../models/Flow";
import { Message } from "../models/Message";
import { User } from "../models/userModel";
import {
  deleteTasks,
  sendCampaign,
  sendRCSTestMessage,
  testRCSParseCampaign,
} from "../services/campaign.service";
import {
  CampaignListItem,
  CampaignResponse,
  CloneCampaignRequestBody,
  CloneCampaignResponse,
  CreateCampaignRequestBody,
  DispatchCampaignRequestBody,
  DispatchCampaignResponse,
  ErrorResponse,
  testRCSCampaignRequestBody,
  testRCSCampaignResponse,
  UpdateCampaignRequestBody,
} from "../types/controllers.types";

export const createCampaign = async (
  req: Request<unknown, unknown, CreateCampaignRequestBody>,
  res: Response
): Promise<Response> => {
  try {
    const { agentId, audienceId, designId } = req.body;

    if (!req.body.title) {
      return res
        .status(400)
        .json({ message: "Title is required" } as ErrorResponse);
    }

    // Verify agent exists or create it
    let existingAgent = await Agent.findOne({
      _id: agentId,
      user: req.user,
    });

    // Create campaign object with all provided fields
    const campaignData: any = {
      agent: agentId,
      user: req.user,
      title: req.body.title,
      description: req.body.description || "",
      countries: req.body.countries || [],
      status: "draft",
    };

    // Add optional fields if provided
    if (audienceId) {
      const audience = await Audience.findOne({
        _id: audienceId,
        user: req.user,
      });
      if (!audience) {
        return res
          .status(404)
          .json({ message: "Audience not found" } as ErrorResponse);
      }
      campaignData.audience = audienceId;
    }

    if (designId) {
      const design = await Design.findOne({ _id: designId, user: req.user });
      if (!design) {
        return res
          .status(404)
          .json({ message: "Design not found" } as ErrorResponse);
      }
      campaignData.design = designId;
    }

    if (req.body.startDate) campaignData.start_date = req.body.startDate;
    if (req.body.endDate) campaignData.end_date = req.body.endDate;
    if (req.body.startTime) campaignData.start_time = req.body.startTime;
    if (req.body.endTime) campaignData.end_time = req.body.endTime;
    if (req.body.maxBudget) campaignData.max_budget = req.body.maxBudget;
    // if (req.body.status) campaignData.status = req.body.status;

    const campaign = new Campaign(campaignData);
    const newCampaign = await campaign.save();

    //remove user from response
    newCampaign.user = undefined;

    return res.status(201).json(newCampaign);
  } catch (error) {
    console.error("Error creating campaign:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const updateCampaign = async (
  req: Request<{ id: string }, unknown, UpdateCampaignRequestBody>,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ message: "Campaign ID is required" } as ErrorResponse);
    }

    // Find campaign by ID and ensure it belongs to the current user
    const campaign = await Campaign.findOne({ _id: id, user: req.user });

    if (!campaign) {
      return res
        .status(404)
        .json({ message: "Campaign not found" } as ErrorResponse);
    }

    // Update fields if provided
    if (req.body.title) campaign.title = req.body.title;
    if (req.body.description !== undefined)
      campaign.description = req.body.description;
    if (req.body.countries) campaign.countries = req.body.countries;
    if (req.body.startDate) campaign.start_date = req.body.startDate;
    if (req.body.endDate) campaign.end_date = req.body.endDate;
    if (req.body.startTime) campaign.start_time = req.body.startTime;
    if (req.body.endTime) campaign.end_time = req.body.endTime;
    if (req.body.design) campaign.design = req.body.design;
    if (req.body.maxBudget) campaign.max_budget = req.body.maxBudget;
    if (req.body.status) campaign.status = req.body.status;

    if (req.body.agentId) campaign.agent = req.body.agentId;
    if (req.body.audienceId) campaign.audience = req.body.audienceId;

    if (req.body.termsAccepted) {
      campaign.termsAccepted = req.body.termsAccepted;
    }

    // Update the updated_at timestamp
    campaign.updated_at = new Date();

    const updatedCampaign = await campaign.save();
    return res.status(200).json(updatedCampaign);
  } catch (error) {
    console.error("Error updating campaign:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getAllCampaigns = async (
  req: Request,
  res: Response<CampaignListItem[] | ErrorResponse>
): Promise<Response<CampaignListItem[] | ErrorResponse>> => {
  try {
    // const campaigns = await Campaign.find({ user: req.user })
    //   .populate("agent")
    //   .populate("audience")
    //   .populate("design");

    const campaigns = await Campaign.find({ user: req.user })
      .select({
        _id: 1,
        title: 1,
        description: 1,
        countries: 1,
        audience: 1,
        design: 1,
        start_date: 1,
        end_date: 1,
        start_time: 1,
        end_time: 1,
        max_budget: 1,
        status: 1,
        termsAccepted: 1,
        folderId: 1,
      })
      .populate({
        path: "agent",
        select: "_id agent_id",
        as: "agentData",
      })
      .populate({
        path: "audience",
        select: "_id name",
        as: "audienceData",
      })
      .populate({
        path: "design",
        select: "_id name platform bot_name",
      })
      .lean();

    campaigns.forEach((campaign: typeof Campaign) => {
      campaign.startDate = campaign.start_date;
      campaign.start_date = undefined;
      campaign.endDate = campaign.end_date;
      campaign.end_date = undefined;
      campaign.startTime = campaign.start_time;
      campaign.start_time = undefined;
      campaign.endTime = campaign.end_time;
      campaign.end_time = undefined;
      campaign.maxBudget = campaign.max_budget;
    });

    return res.status(200).json(campaigns);
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const getCampaignById = async (
  req: Request<{ id: string }>,
  res: Response<CampaignResponse | ErrorResponse>
): Promise<Response<CampaignResponse | ErrorResponse>> => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ message: "Campaign ID is required" } as ErrorResponse);
    }

    const campaign = await Campaign.findOne(
      { _id: id, user: req.user },
      {
        _id: 1,
        title: 1,
        description: 1,
        countries: 1,
        audience: 1,
        agent: 1,
        design: 1,
        start_date: 1,
        end_date: 1,
        start_time: 1,
        end_time: 1,
        max_budget: 1,
        status: 1,
      }
    ).lean();

    if (campaign?.agent) {
      const agent = campaign.agent;
      delete campaign.agent;
      campaign.agentId = agent._id.toString();
    }

    if (campaign?.audience) {
      campaign.audienceId = campaign.audience;
      delete campaign.audience;
    }
    // .populate("agent")
    // .populate("audience")
    // .populate("design");

    if (!campaign) {
      return res
        .status(404)
        .json({ message: "Campaign not found" } as ErrorResponse);
    }

    campaign.startDate = campaign.start_date;
    campaign.start_date = undefined;
    campaign.endDate = campaign.end_date;
    campaign.end_date = undefined;
    campaign.startTime = campaign.start_time;
    campaign.start_time = undefined;
    campaign.endTime = campaign.end_time;
    campaign.end_time = undefined;
    campaign.maxBudget = campaign.max_budget;

    return res.status(200).json(campaign as CampaignResponse);
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const deleteCampaign = async (
  req: Request<{ id: string }>,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const campaign = await Campaign.findOne({ _id: id, user: req.user });
    if (!campaign) {
      return res
        .status(404)
        .json({ message: "Campaign not found" } as ErrorResponse);
    }
    await Campaign.deleteOne({ _id: id });
    return res.status(200).json({ message: "Campaign deleted successfully" });
  } catch (error) {
    console.error("Error deleting campaign:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const dispatchCampaign = async (
  req: Request<unknown, unknown, DispatchCampaignRequestBody>,
  res: Response<DispatchCampaignResponse | ErrorResponse>
): Promise<Response> => {
  try {
    const { campaignId } = req.body;
    const campaign = await Campaign.findOne({
      _id: campaignId,
      user: req.user,
    });
    if (!campaign) {
      return res.status(404).json({
        status: "error",
        message: "Campaign not found",
      } as ErrorResponse);
    }

    if (campaign.status !== "draft") {
      return res.status(400).json({
        status: "error",
        message: "Campaign is not in a dispatchable state.",
      } as ErrorResponse);
    }

    let result: any;
    if (process.env.NODE_ENV !== "development") {
      result = await sendCampaign(campaignId);
      console.log("Campaign sent successfully:", result);
    } else {
      result = {
        taskNames: ["test-task-1", "test-task-2"], // Mocked task names for development
      };
    }
    if (result.taskNames && result.taskNames.length > 0) {
      campaign.taskNames = result.taskNames;

      campaign.status = "scheduled";
      await campaign.save();
      return res.status(200).json({
        status: "success",
        message: "Campaign scheduled successfully",
        campaignId: campaign._id.toString(),
        campaignStatus: campaign.status,
      } as DispatchCampaignResponse);
    } else {
      return res.status(400).json({
        status: "error",
        message: "No tasks found for the campaign",
      } as ErrorResponse);
    }
  } catch (error) {
    console.error("Error sending test campaign:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const cancelCampaign = async (
  req: Request<unknown, unknown, DispatchCampaignRequestBody>,
  res: Response<DispatchCampaignResponse | ErrorResponse>
): Promise<Response> => {
  try {
    const { campaignId } = req.body;
    const campaign = await Campaign.findOne({
      _id: campaignId,
      user: req.user,
    });
    if (!campaign) {
      return res.status(404).json({
        status: "error",
        message: "Campaign not found",
      } as ErrorResponse);
    }
    if (campaign.status !== "scheduled") {
      return res.status(400).json({
        status: "error",
        message: "Campaign is not in a cancellable state",
      } as ErrorResponse);
    }

    const startDateTime = new Date(
      `${campaign.startDate}T${campaign.startTime}`
    );
    const now = new Date();
    const twentyFourHoursFromNow = new Date(
      now.getTime() + 24 * 60 * 60 * 1000
    );
    if (startDateTime < twentyFourHoursFromNow) {
      return res.status(400).json({
        status: "error",
        message: "Campaign cannot be cancelled within 24 hours of start time",
      } as ErrorResponse);
    }

    if (!campaign.taskNames || campaign.taskNames.length === 0) {
      campaign.status = "cancelled";
      await campaign.save();
      return res.status(200).json({
        status: "success",
        message: "Campaign cancelled successfully",
        campaignId: campaign._id.toString(),
        campaignStatus: campaign.status,
      } as DispatchCampaignResponse);
    }

    if (process.env.NODE_ENV !== "development") {
      const result = await deleteTasks(campaign.taskNames as string[]);
      console.log("Campaign cancel:", result);
    }

    campaign.status = "cancelled";
    await campaign.save();
    return res.status(200).json({
      status: "success",
      message: "Campaign cancelled successfully",
      campaignId: campaign._id.toString(),
      campaignStatus: campaign.status,
    } as DispatchCampaignResponse);
  } catch (error) {
    console.error("Error cancelling campaign:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const tasksCampaign = async (
  req: Request<unknown, unknown, { campaignId: string; taskNames?: string[] }>,
  res: Response
): Promise<Response> => {
  try {
    const { campaignId } = req.body;

    if (!campaignId) {
      return res
        .status(400)
        .json({ message: "Campaign ID is required" } as ErrorResponse);
    }

    const campaign = await Campaign.findOne({
      _id: campaignId,
      user: req.user,
    });

    campaign.taskNames = req.body.taskNames || [];
    campaign.save();

    return res.status(200).json({
      message: `Tasks for campaign ${campaignId} added successfully`,
    });
  } catch (error) {
    console.error("Error processing campaign tasks:", error);
    return res
      .status(500)
      .json({ message: "Internal server error" } as ErrorResponse);
  }
};

export const duplicateCampaignTemplate = async (
  req: Request<{ designId: string }>,
  res: Response
): Promise<Response> => {
  try {
    const { designId } = req.params;
    const { name, folder, bot_description } = req.body;

    // Fetch original design with populated flows and messages
    const originalDesign = await Design.findById(designId)
      .populate({
        path: "flows",
        populate: { path: "messages" },
      })
      .populate("edges")
      .lean();

    if (!originalDesign) {
      throw new Error("Original design not found");
    }

    const flowIdMap = new Map();

    const tempFlows = [];

    // 1. Create flows in memory (without saving)
    for (const flow of originalDesign.flows) {
      const tempFlow = new Flow({
        name: flow.name,
        position_x: flow.position_x,
        position_y: flow.position_y,
        type: flow.type,
        design: undefined, // Will set after design is created
        messages: [],
      });
      tempFlows.push({
        originalId: flow._id.toString(),
        flow: tempFlow,
        messages: flow.messages,
      });
    }

    // 2. Create the new design first
    const newDesign = new Design({
      name: `${name || originalDesign.name} (copy)`,
      platform: originalDesign.platform,
      user: req.user,
      folder: folder || null,
      flows: [],
      edges: [],
      created_at: new Date(),
      updated_at: new Date(),
      bot_profile_picture: originalDesign.bot_profile_picture,
      bot_description: bot_description || originalDesign.bot_description,
      bot_name: originalDesign.bot_name,
      deleted: false,
      metadata: originalDesign.metadata,
      first_flow: null, // Will set later
    });

    await newDesign.save();

    // 3. Now finalize flows with correct design reference
    for (const { originalId, flow, messages } of tempFlows) {
      flow.design = newDesign._id;

      // Save flow first to get ID
      await flow.save();

      // Map old ID to new ID
      flowIdMap.set(originalId, flow._id);

      // Create messages with valid flow ID
      const newMessages = await Promise.all(
        messages.map(async (msg: any) => {
          const newMsg = new Message({
            text: msg.text,
            rich_message: msg.rich_message,
            type: msg.type,
            from_bot: msg.from_bot,
            metadata: msg.metadata,
            flow: flow._id,
          });
          await newMsg.save();
          return newMsg._id;
        })
      );

      flow.messages = newMessages;
      await flow.save(); // Update with messages

      newDesign.flows.push(flow._id);
    }

    // 4. Update first_flow reference
    if (originalDesign.first_flow) {
      const mappedFirstFlow = flowIdMap.get(
        originalDesign.first_flow.toString()
      );
      newDesign.first_flow = mappedFirstFlow;
    }

    // 5. Create edges with mapped flow references
    const newEdges = await Promise.all(
      originalDesign.edges.map(async (edge: any) => {
        const newEdge = new Edge({
          label: edge.label,
          type: edge.type,
          sourceHandle: edge.sourceHandle,
          source: flowIdMap.get(edge.source.toString()),
          target: flowIdMap.get(edge.target.toString()),
          design: newDesign._id,
        });
        await newEdge.save();
        return newEdge._id;
      })
    );

    // 6. Attach edges and save design
    newDesign.edges = newEdges;
    const result = await newDesign.save();

    if (result) {
      return success(res, newDesign, "Campaign duplicated successfully", 200);
    }
    throw new Error("Error saving the new design!");
  } catch (err) {
    console.error("Error duplicating campaign template:", err);
    return error(
      res,
      err as Error,
      "Failed to duplicate campaign template",
      500
    );
  }
};

export const getCampaignDesigns = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const designs = await Design.find(
      { user: req.user },
      {
        _id: 1,
        name: 1,
      }
    ).lean();
    return res.status(200).json(designs);
  } catch (error) {
    console.error("Error fetching campaign designs:", error);
    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const cloneCampaign = async (
  req: Request<{ id: string }, unknown, CloneCampaignRequestBody>,
  res: Response<CloneCampaignResponse | ErrorResponse>
): Promise<Response<CloneCampaignResponse | ErrorResponse>> => {
  try {
    const { id } = req.params;
    const { title, description, folderId } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Campaign ID is required",
      } as ErrorResponse);
    }

    const campaign = await Campaign.findOne({ _id: id, user: req.user });
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      } as ErrorResponse);
    }

    const clonedCampaign = new Campaign({
      ...campaign.toObject(),
      _id: undefined, // Clear the ID to create a new document
      user: req.user,
      title: title || campaign.title, // Use provided title or original title
      description: description || campaign.description, // Use provided description or original description
      folderId: folderId || null, // Set folder if provided
      status: "draft", // Reset status to draft
      created_at: new Date(),
      updated_at: new Date(),
    });

    const savedCampaign = await clonedCampaign.save();

    return res.status(201).json({
      success: true,
      message: "Campaign cloned successfully",
      campaignId: savedCampaign._id.toString(),
    } as CloneCampaignResponse);
  } catch (error) {
    console.error("Error cloning campaign:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const moveCampaignToFolder = async (
  req: Request<{ id: string }, unknown, { folderId?: string }>,
  res: Response<CloneCampaignResponse | ErrorResponse>
): Promise<Response<CloneCampaignResponse | ErrorResponse>> => {
  try {
    const { id } = req.params;
    const { folderId } = req.body;

    const campaign = await Campaign.findOne({ _id: id, user: req.user });
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      } as ErrorResponse);
    }

    if (folderId) {
      campaign.folderId = folderId;
      await campaign.save();
    } else {
      campaign.folderId = null; // Clear folder if no folderId provided
      await campaign.save();
    }

    return res.status(200).json({
      success: true,
      message: "Campaign moved to folder successfully",
      campaignId: campaign._id.toString(),
    } as CloneCampaignResponse);
  } catch (error) {
    console.error("Error moving campaign to folder:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    } as ErrorResponse);
  }
};

export const testRCSCampaign = async (
  req: Request<unknown, unknown, testRCSCampaignRequestBody>,
  res: Response<testRCSCampaignResponse>
): Promise<Response<testRCSCampaignResponse>> => {
  try {
    let { campaignId, designId, agentId, msisdns } = req.body;

    // Validate input parameters
    if (!((msisdns && campaignId) || (msisdns && designId && agentId))) {
      return res.status(400).json({
        success: false,
        message:
          "You must provide either msisdns & campaignId or msisdns & designId & agentId",
      });
    }

    const user = req.user as typeof User;
    const clientID = user?.clientId;

    if (!clientID) {
      return res.status(400).json({
        success: false,
        message: "Client ID is not associated with the user",
        error: "Client ID is not associated with the user",
      });
    }

    // Handle campaign-based request
    if (campaignId && msisdns) {
      const campaign = await Campaign.findOne({
        _id: campaignId,
        user: req.user,
      }).populate("design agent");

      if (!campaign) {
        return res.status(404).json({
          success: false,
          message: "Campaign not found",
          error: "Campaign not found",
        });
      }

      if (!campaign.design) {
        return res.status(400).json({
          success: false,
          message: "Campaign does not have a design associated",
          error: "Campaign does not have a design associated",
        });
      }

      designId = campaign.design._id.toString();

      // Use populated agent or find by ID
      let agent;
      if (
        campaign.agent &&
        typeof campaign.agent === "object" &&
        "agent_id" in campaign.agent
      ) {
        agent = campaign.agent;
      } else {
        agent = await Agent.findOne({
          _id: agentId || campaign.agent.toString(),
        });
      }

      if (!agent) {
        return res.status(404).json({
          success: false,
          message: "Agent not found",
          error: "Agent not found",
        });
      }

      agentId = agent.agent_id;
    }

    // Validate required parameters after processing
    if (!designId) {
      return res.status(400).json({
        success: false,
        message: "Design ID is required",
        error: "Design ID is required",
      });
    }

    if (!agentId) {
      return res.status(400).json({
        success: false,
        message: "Agent ID is required",
        error: "Agent ID is required",
      });
    }

    // Parse campaign to get asset ID
    const assetId = await testRCSParseCampaign(
      "Test Campaign",
      clientID,
      designId,
      process.env.NODE_ENV === "production" ? "production" : "staging"
    );

    if (!assetId) {
      return res.status(500).json({
        success: false,
        message: "Failed to parse campaign",
        error: "Failed to parse campaign",
      });
    }

    // Send messages synchronously using Promise.allSettled for better error handling
    const messagePromises = msisdns.map(async (msisdn) => {
      try {
        const { success, errors } = await sendRCSTestMessage(
          msisdn,
          assetId,
          agentId as string,
          41966
        );
        return { msisdn, success, error: errors?.join(", ") };
      } catch (error) {
        return {
          msisdn,
          success: false,
          error:
            error instanceof Error ? error.message : "Unknown error occurred",
        };
      }
    });

    const results = await Promise.allSettled(messagePromises);

    // Process results and handle any rejected promises
    const responses: { msisdn: string; success: boolean; error?: string }[] =
      [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        responses.push(result.value);
      } else {
        responses.push({
          msisdn: msisdns[index],
          success: false,
          error: `Promise rejected: ${result.reason}`,
        });
      }
    });

    // Check for failures and return appropriate response
    const failures = responses.filter((r) => !r.success);

    if (failures.length > 0) {
      return res.status(400).json({
        success: false,
        error: failures.map((r) => r.error || `Failed to send to ${r.msisdn}`),
        results: responses, // Include all results for debugging
      });
    }

    return res.status(200).json({
      success: true,
      message: "Test RCS campaign sent successfully",
      results: responses,
    });
  } catch (error) {
    console.error("Error testing RCS campaign:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
