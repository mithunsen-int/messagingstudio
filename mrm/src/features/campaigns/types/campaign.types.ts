export type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';

export interface BaseCampaignEntity {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CampaignAgent {
  _id?: string;
  agentId?: string;
  type: 'input' | 'select' | null; // 'input' for manual entry, 'select' for existing agent
}

export interface CampaignAudience {
  type: 'file' | 'manual' | 'previous' | null;
  _id?: string; // For existing audiences
  file?: File; // For file uploads
  manual?: string[]; // For manual entries
  previous?: string; // ID of a previously saved audience
}

export interface CampaignSchedule {
  startDate: string; // ISO string
  endDate: string; // ISO string
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export interface CampaignUI {
  _id?: string; // Optional for new campaigns
  agent: CampaignAgent;
  audience: CampaignAudience;
  title: string;
  description: string;
  countries: string[];
  schedule: CampaignSchedule;
  design?: string;
  maxBudget?: number;
  termsAccepted?: boolean;
  status?: CampaignStatus;
}

export interface CampaignAPI extends BaseCampaignEntity {
  agentId: string;
  audienceId: string;
  title: string;
  description: string;
  countries: string[];
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxBudget: number;
  status: CampaignStatus;
  design?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CampaignStep =
  | 'rbm-setup'
  | 'campaign-setup'
  | 'audience-setup'
  | 'check-your-audience'
  | 'release-schedule'
  | 'campaign-content'
  | 'campaign-pricing'
  | 'review'
  | 'campaign-complete';

export const CAMPAIGN_STEPS: CampaignStep[] = [
  'rbm-setup',
  'audience-setup',
  'campaign-setup',
  'check-your-audience',
  'release-schedule',
  'campaign-content',
  'campaign-pricing',
  'review',
  'campaign-complete',
];

export interface CampaignAgentDb {
  _id: string;
  agent_id: string;
}

export interface CampaignAudienceDb {
  _id: string;
  name: string;
}

export interface CampaignPricing {
  countryId: string;
  countryName: string;
  basic: number;
  singleRate: number;
  session: number;
}

// Query Types
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: string; // e.g., 'rbm', 'non-rbm', 'country'
  country?: string; // For filtering by country
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface CreateCampaignRequest {
  title: string;
  description: string;
  countries: string[];
  agentId: string;
  audienceId: string;
  startDate?: string;
  endDate?: string;
  startTime?: string; // HH:mm format
  endTime?: string; // HH:mm format
  maxBudget?: number;
  design?: string;
}

export interface CreateCampaignResponse {
  _id: string;
  agentId: string;
  title: string;
  description: string;
  countries: string[];
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxBudget: number;
  status: CampaignStatus;
  design?: string;
  audienceId: string;
  termsAccepted?: boolean;
}

export interface UpdateCampaignRequest {
  title?: string;
  description?: string;
  countries?: string[];
  agentId?: string;
  audienceId?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string; // HH:mm format
  endTime?: string; // HH:mm format
  maxBudget?: number;
  design?: string;
  termsAccepted?: boolean;
}

export type PhoneNumber = {
  id: string;
  rbm_enabled: boolean;
  number: string;
  country: string;
};

export interface CampaignDesign {
  _id: string;
  name: string;
}

export interface CampaignDesignData {
  _id: string;
  name: string;
  platform: 'RCS' | string;
  user?: string;
  flows?: string[];
  edges?: string[];
  bot_profile_picture: string;
  bot_description?: string;
  bot_name?: string;
  deleted?: boolean;
  created_at?: string;
  metadata?: any[];
  __v?: number;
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
  design?: {
    _id: string;
    name: string;
    bot_name?: string;
    platform?: string;
  };
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  maxBudget: number;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled';
  folderId?: string;
}

export interface TestRcsResponse {
  success: boolean;
  error: string[] | string;
  results: {
    msisdn: string;
    success: boolean;
    error?: string;
  }[];
}
export interface TestRcsParams {
  campaignId: string;
  designId?: string;
  agentId?: string;
  msisdns: string[];
}
