import { ADMIN_EMAILS, PLAN_LIMITS } from "../config";
import { Campaign } from "../models/Campaign";
import { Design } from "../models/Design";
import { Subscription } from "../models/Subscription";
import { User } from "../models/userModel";
import { Wallet } from "../models/Wallet";

/**
 * Gets the user's current plan type based on subscription status
 * @param user User document or ID to check plan for
 * @returns Promise resolving to the user's plan type ('free' or 'unlimited')
 * @throws Error if user lookup or subscription check fails
 */

export const getUserPlanType = async (
  user: typeof User
): Promise<keyof typeof PLAN_LIMITS> => {
  try {
    let isAdmin = false;
    const userData = await User.findOne({ _id: user });

    if (!userData) {
      throw new Error("No user found!");
    }

    isAdmin = ADMIN_EMAILS.some((emailPart: string) => {
      return userData.username.includes(emailPart);
    });

    if (isAdmin) {
      return "unlimited" as keyof typeof PLAN_LIMITS;
    }

    const subscription = await Subscription.findOne({
      userId: userData?._id,
    }).sort({ createdAt: -1 });

    if (!subscription || subscription?.status === "Cancelled") {
      return "free" as keyof typeof PLAN_LIMITS;
    }

    return "unlimited" as keyof typeof PLAN_LIMITS;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

/**
 * Checks if the user can create a new design
 * @param user User document or ID to check the number of designs the user has created so far
 * @returns Promise resolving to boolean indicating if user can create a design
 * @throws Error if plan lookup or design count fails
 */
export const canCreateDesign = async (user: typeof User): Promise<boolean> => {
  const plan = await getUserPlanType(user);
  const limits = PLAN_LIMITS[plan];

  // Only count designs that are not deleted
  const designStatusFilter = {
    user: user,
    deleted: false, // Only count designs with these statuses
  };
  const userDesignCount = await Design.countDocuments(designStatusFilter);
  return limits.maxDesigns > userDesignCount;
};

/**
 * Checks if the user can create a new campaign
 * @param user User document or ID to check the number of campaigns the user has created so far
 * @returns Promise resolving to boolean indicating if user can create a campaign
 * @throws Error if plan lookup or campaign count fails
 */
export const canCreateCampaign = async (
  user: typeof User
): Promise<boolean> => {
  const plan = await getUserPlanType(user);
  const limits = PLAN_LIMITS[plan];
  // Only count campaigns with status 'completed' or 'scheduled'
  const campaignStatusFilter = {
    user: user,
    status: { $in: ["completed", "scheduled", "active"] },
    isDeleted: false, // Only count campaigns that are not deleted
  };
  const userCampaignCount = await Campaign.countDocuments(campaignStatusFilter);
  console.log(`User ${user} has ${userCampaignCount} campaigns`);
  console.log(`Max campaigns allowed: ${limits.maxCampaigns}`);
  return limits.maxCampaigns > userCampaignCount;
};

/**
 * Gets the user's wallet balance
 * @param user User document or ID to get wallet balance for
 * @returns Promise resolving to the user's wallet balance
 * @throws Error if wallet lookup fails
 */
export const getUserWalletBalance = async (
  user: typeof User
): Promise<number> => {
  const wallet = await Wallet.findOne({ user: user });
  if (!wallet) {
    return 0;
  }
  return wallet.balance;
};
