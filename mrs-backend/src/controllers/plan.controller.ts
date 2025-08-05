import { Request, Response } from "express";

import { PLAN_LIMITS } from "../config";
import { error, success } from "../lib/responseHandler";
import { Campaign } from "../models/Campaign";
import { Design } from "../models/Design";
import { getUserPlanType, getUserWalletBalance } from "../utils/plan";

export const planUsage = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    const plan = await getUserPlanType(user);
    const limits = PLAN_LIMITS[plan];
    const designStatusFilter = {
      user: user,
      deleted: false, // Only count designs with these statuses
    };
    const userDesignCount = await Design.countDocuments(designStatusFilter);
    // Only count campaigns with status 'completed' or 'scheduled'
    const campaignStatusFilter = {
      user: user,
      status: { $in: ["completed", "scheduled", "active"] },
      isDeleted: false, // Only count campaigns that are not deleted
    };
    const userCampaignCount = await Campaign.countDocuments(
      campaignStatusFilter
    );
    const userWalletBalance = await getUserWalletBalance(user);
    const data = {
      plan: plan,
      limits: limits,
      used: {
        designs: userDesignCount,
        campaigns: userCampaignCount,
      },
      walletBalance: userWalletBalance,
    };

    return success(res, data, "Plan usage fetched successfully", 200);
  } catch (err) {
    console.error(err);
    return error(res, err as Error, "Failed to get plan usage", 500);
  }
};
