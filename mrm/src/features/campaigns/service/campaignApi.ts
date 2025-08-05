import apiClient from '@/utils/apiClient';
import {
  CampaignAgentDb,
  CampaignAudienceDb,
  CampaignDesign,
  CampaignDesignData,
  CampaignListItem,
  CampaignPricing,
  CreateCampaignRequest,
  CreateCampaignResponse,
  PaginatedResponse,
  PhoneNumber,
  QueryParams,
  TestRcsParams,
  TestRcsResponse,
  UpdateCampaignRequest,
} from '../types/campaign.types';

export const campaignService = {
  createCampaign: async (data: CreateCampaignRequest): Promise<CreateCampaignResponse> => {
    const response = await apiClient.post(`/campaigns`, { ...data });
    return response.data;
  },

  updateCampaign: async (
    id: string,
    data: UpdateCampaignRequest,
  ): Promise<CreateCampaignResponse> => {
    const response = await apiClient.put(`/campaigns/${id}`, { ...data });
    return response.data;
  },

  getCampaign: async (id: string): Promise<CreateCampaignResponse> => {
    const response = await apiClient.get(`/campaigns/${id}`);
    return response.data;
  },

  getCampaigns: async (params?: QueryParams): Promise<CampaignListItem[]> => {
    const response = await apiClient.get('/campaigns', { params });
    return response.data;
  },

  getAgents: async (): Promise<CampaignAgentDb[]> => {
    const response = await apiClient.get('/campaign/agents');
    return response.data;
  },

  getAudiences: async (): Promise<CampaignAudienceDb[]> => {
    const response = await apiClient.get('/campaign/audience');
    return response.data;
  },

  getCountryPricing: async (): Promise<CampaignPricing[]> => {
    const response = await apiClient.get('/rcs-pricing');
    return response.data;
  },

  createAgent: async (agentId: string): Promise<CampaignAgentDb> => {
    const response = await apiClient.post('/campaign/agents', { agent_id: agentId });
    return response.data;
  },

  uploadAudienceFile: async (file: File, agentId: string): Promise<{ audienceId: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', file.name);
    formData.append('fileType', file.type);
    formData.append('type', 'file');
    formData.append('agentId', agentId);
    const response = await apiClient.post('campaign/audience/upload-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadManualAudience: async (
    numbers: string[],
    agentId: string,
  ): Promise<{ audienceId: string }> => {
    const response = await apiClient.post('campaign/audience/manual-upload', {
      numbers,
      agentId,
      type: 'upload',
    });
    return response.data;
  },

  getPaginatedAudiencesMsisdns: async (
    audianceId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<PhoneNumber[]>> => {
    const response = await apiClient.get(`/campaign/audience/${audianceId}/msisdns`, { params });
    return response.data;
  },

  deleteMsisdnFromAudience: async (
    audienceId: string,
    msisdns: string[],
  ): Promise<{ success: boolean; deletedCount: number; message: string }> => {
    const response = await apiClient.delete(`/campaign/audience/msisdns`, {
      data: {
        audienceId,
        msisdns,
      },
    });
    return {
      success: true,
      deletedCount: response.data.deletedCount,
      message: `${response.data.deletedCount} MSISDNs deleted successfully`,
    };
  },

  getAudienceStatsById: async (
    audienceId: string,
  ): Promise<{
    id: string;
    rbmEnabledNumbers: number;
    nonRbmEnabledNumbers: number;
    totalNumbers: number;
    countries: string[];
  }> => {
    const response = await apiClient.get(`/campaign/audience/${audienceId}/stats`);
    return response.data;
  },

  getDesigns: async (): Promise<CampaignDesign[]> => {
    const response = await apiClient.get('/campaigns/designs');
    return response.data;
  },

  getDesignById: async (designId: string): Promise<CampaignDesignData> => {
    const response = await apiClient.get(`/designs/${designId}`);
    return response.data;
  },

  removeCampaign: async (campaignId: string): Promise<void> => {
    await apiClient.delete(`/campaigns/${campaignId}`);
  },

  cloneCampaign: async (
    id: string,
    title: string,
    description: string,
    folderId?: string,
  ): Promise<{ success: boolean; message: string; campaignId: string }> => {
    const response = await apiClient.post(`/campaigns/clone/${id}`, {
      folderId,
      title,
      description,
    });
    return response.data;
  },

  moveCampaignToFolder: async (
    id: string,
    folderId?: string,
  ): Promise<{ success: boolean; message: string; campaignId: string }> => {
    const response = await apiClient.post(`/campaigns/move/${id}`, { folderId });
    return response.data;
  },

  testRcs: async (params: TestRcsParams): Promise<TestRcsResponse> => {
    const { data } = await apiClient.post(`/campaigns/test-rcs`, params);
    return data;
  },
};
