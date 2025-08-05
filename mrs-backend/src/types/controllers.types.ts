import { Request } from "express";

/**
 * Common error response interface used across controllers
 */
export interface ErrorResponse {
  message: string;
  details?: string;
  success?: boolean;
}

/**
 * Agent controller interfaces
 */
export interface CreateAgentRequestBody {
  agent_id: string;
}

/**
 * MSISDN interface for phone numbers
 */
export interface MSISDN {
  _id?: string;
  number: string;
  country?: string;
  rbm_enabled?: boolean;
}

/**
 * Audience controller interfaces
 */
export interface CreateAudienceRequestBody {
  numbers: Array<MSISDN>;
  name?: string;
  type?: "upload" | "file" | "previous";
}

// New interface for manual number upload
export interface CreateManualAudienceRequestBody {
  numbers: string[];
  name?: string;
  type: "upload";
  agentId: string;
}

// New interface for previous list selection
export interface CreatePreviousListAudienceRequestBody {
  previousListId: string;
  name?: string;
  type: "previous";
  agentId: string;
}

// New interface for file upload (extends existing CSV functionality)
export interface CreateFileAudienceRequestBody {
  name?: string;
  type: "file";
  fileName?: string;
  fileType?: string;
}

/**
 * Audience response interfaces
 */
export interface AudienceSetupResponse {
  success: boolean;
  audienceId?: string;
  message: string;
  count?: number;
}

export interface PreviousListItem {
  id: string;
  name: string;
  count: number;
  createdAt: string;
  status?: string;
}

/**
 * Campaign controller interfaces
 */
export interface CreateCampaignRequestBody {
  title: string;
  description?: string;
  countries?: string[];
  agentId: string;
  audienceId?: string;
  designId?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  maxBudget?: number;
  status?: string;
}

export interface UpdateCampaignRequestBody {
  agentId?: string;
  audienceId?: string;
  title?: string;
  description?: string;
  countries?: string[];
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  design?: string;
  maxBudget?: number;
  status?: string;
  termsAccepted?: boolean;
}

/**
 * Type for extending Express Request with user property
 */
export interface AuthenticatedRequest extends Request {
  user?: any;
  agentId?: string;
}

// Additional audience endpoints interfaces
export interface AudienceValidationResult {
  validNumbers: string[];
  invalidNumbers: string[];
  totalCount: number;
  validCount: number;
  invalidCount: number;
}

export interface DeleteMsisdnsRequest {
  audienceId: string;
  msisdns: string[];
}
export interface DeleteMsisdnsResponse {
  success: boolean;
  message: string;
  deletedCount?: number;
}

export interface CampaignResponse {
  _id: string;
  title: string;
  description?: string;
  countries?: string[];
  audience: string;
  agent: string;
  design?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  maxBudget?: number;
  status?: string;
}

export type DispatchCampaignRequestBody = {
  campaignId: string;
};

export type DispatchCampaignResponse = {
  status: "success" | "error";
  message: string;
  campaignId?: string;
  error?: string;
  campaignStatus?: string;
};

export interface AudienceStatsResponse {
  id: string;
  rbmEnabledNumbers: number;
  nonRbmEnabledNumbers: number;
  totalNumbers: number;
  countries: string[];
}

export interface MSISDNQueryParams {
  limit?: string | number;
  page?: string | number;
  filter?: "rbm" | "non-rbm" | "country";
  country?: string;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
}

export interface CampaignListItem {
  _id: string;
  agent: {
    _id: string;
    agent_id: string;
  };
  title: string;
  description: string;
  countries: string[];
  audience: {
    _id: string;
    name: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxBudget: number;
  status: "draft" | "scheduled" | "running" | "completed" | "cancelled";
  termsAccepted?: boolean;
  folderId?: string;
}

export interface CloneCampaignRequestBody {
  title: string;
  description: string;
  folderId?: string;
}
export interface CloneCampaignResponse {
  success: boolean;
  message: string;
  campaignId?: string;
}

export interface testRCSCampaignRequestBody {
  msisdns: string[];
  campaignId?: string;
  designId?: string;
  agentId?: string;
}
export interface testRCSCampaignResponse {
  success: boolean;
  message?: string;
  error?: string | string[];
  results?: Array<{
    msisdn: string;
    success: boolean;
    error?: string | string[];
  }>;
}
