export interface Agent {
  _id?: string;
  agent_id?: string;
  newAgent?: boolean;
}
export interface Campaign {
  _id: string;
  agent: Agent;
  agentId?: string;
  audienceId?: string;
  title: string;
  description: string;
  countries: string[];
  rbmAgent: RBMAgent;
  audience: Audience;
  schedule: Schedule;
  design?: {
    id?: string;
    name?: string;
    bot_name?: string;
    platform?: string;
  };
  pricing: Pricing;
  status: 'draft' | 'scheduled' | 'active' | 'completed';
  created_at?: string;
  updated_at?: string;
}

export interface RBMAgent {
  id: string;
  agent_id?: string;
  name?: string;
}

export interface Audience {
  id?: string;
  type?: 'upload' | 'previous' | 'file';
  numbers?: string[];
  previousListId?: string;
  fileName?: string;
  size?: number;
  status?: string;
}

export interface Schedule {
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
}

export interface Pricing {
  budget: number;
  estimatedReach: number;
  costPerMessage: number;
  totalCost: number;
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

// Campaign localStorage utility
export interface StoredCampaign {
  id: string;
  data: any;
  status: 'draft' | 'complete';
  updatedAt: number;
}

const STORAGE_KEY = 'mrm_campaigns';

export function getStoredCampaigns(): StoredCampaign[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveStoredCampaigns(campaigns: StoredCampaign[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
}

export function addOrUpdateCampaign(id: string, data: any, status: 'draft' | 'complete' = 'draft') {
  const campaigns = getStoredCampaigns();
  const idx = campaigns.findIndex((c) => c.id === id);
  const updated: StoredCampaign = { id, data, status, updatedAt: Date.now() };
  if (idx >= 0) {
    campaigns[idx] = updated;
  } else {
    campaigns.push(updated);
  }
  saveStoredCampaigns(campaigns);
}

export function markCampaignComplete(id: string) {
  const campaigns = getStoredCampaigns();
  const idx = campaigns.findIndex((c) => c.id === id);
  if (idx >= 0) {
    campaigns[idx].status = 'complete';
    campaigns[idx].updatedAt = Date.now();
    saveStoredCampaigns(campaigns);
  }
}

export function removeCampaign(id: string) {
  const campaigns = getStoredCampaigns().filter((c) => c.id !== id);
  saveStoredCampaigns(campaigns);
}
