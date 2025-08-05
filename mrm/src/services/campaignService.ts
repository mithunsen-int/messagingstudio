import { CampaignPricing } from '@/features/campaigns/types/campaign.types';
import { Design } from '@/utils/types';
import { MrsApi } from '../utils/MrsApi';
import { Audience, Campaign, Pricing, RBMAgent, Schedule } from '../utils/campaignTypes';
import { AudienceData, AudienceService, AudienceSetupRequest } from './audienceService';

export interface CreateCampaignRequest {
  name: string;
  description: string;
  countries: string[];
  rbmAgent: RBMAgent;
  audience: Audience;
  schedule: Schedule;
  design?: any;
  pricing: Pricing;
}

export interface CreateCampaignResponse {
  _id?: string;
  title: string;
  description: string;
  countries: string[];
  agent: {
    agent_id?: string;
  };
  audience: Audience;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  design?: Design;
  max_budget: number;
  status: string;
}

export interface CampaignResponse {
  _id: string;
  agent: {
    agent_id: string;
  };
  title: string;
  description: string;
  countries: string[];
  start_date: string; // ISO Date format (YYYY-MM-DD)
  end_date: string; // ISO Date format (YYYY-MM-DD)
  start_time: string; // HH:mm format
  end_time: string; // HH:mm format
  max_budget: number;
  status: 'draft' | 'active' | 'completed' | 'cancelled'; // Extend as needed
  design?: string;
  audienceId: string;
}

export interface UpdateCampaignRequest extends Partial<CreateCampaignRequest> {}

export class CampaignService {
  private static instance: CampaignService;
  private audienceService: AudienceService;

  private constructor() {
    this.audienceService = AudienceService.getInstance();
  }

  private readonly API_BASE_URL = MrsApi.baseUrl;

  public static getInstance(): CampaignService {
    if (!CampaignService.instance) {
      CampaignService.instance = new CampaignService();
    }
    return CampaignService.instance;
  }

  async createCampaign(data: CreateCampaignRequest): Promise<Campaign> {
    try {
      const response = await MrsApi.client.post(`${this.API_BASE_URL}/campaigns`, {
        ...data,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async updateCampaign(id: string, data: UpdateCampaignRequest): Promise<Campaign> {
    try {
      const response = await MrsApi.client.put(`${this.API_BASE_URL}/campaigns/${id}`, {
        ...data,
        rbmAgent: data?.rbmAgent?.id ? { id: data.rbmAgent.id } : undefined,
        audience: data?.audience?.numbers ? { numbers: data.audience.numbers } : undefined,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Handle audience setup for campaign creation/update
   */
  async handleAudienceSetup(
    audienceData: AudienceData,
    agentId: string,
  ): Promise<{
    success: boolean;
    audienceId?: string;
    processedAudience?: Audience;
    message: string;
  }> {
    try {
      console.log('Processing audience setup:', audienceData);

      if (audienceData.type === 'file') {
        console.log('Handling file upload audience');

        // For file uploads, the actual file processing should be done
        // through the AudienceService.uploadFileWithProgress method
        const request: AudienceSetupRequest = { audience: audienceData, agentId };
        const result = await this.audienceService.setupAudience(request);

        return {
          success: result.success,
          audienceId: result.audienceId,
          processedAudience: {
            type: 'file',
            fileName: audienceData.fileName,
            fileSize: audienceData.fileSize,
            fileType: audienceData.fileType,
            count: result.count,
          } as Audience,
          message: result.message,
        };
      } else if (audienceData.type === 'upload') {
        console.log('Handling manual number upload');

        const request: AudienceSetupRequest = { audience: audienceData, agentId };
        const result = await this.audienceService.setupAudience(request);

        return {
          success: result.success,
          audienceId: result.audienceId,
          processedAudience: {
            type: 'upload',
            numbers: audienceData.numbers,
            count: result.count,
          } as Audience,
          message: result.message,
        };
      } else if (audienceData.type === 'previous') {
        console.log('Handling previous list selection');

        const request: AudienceSetupRequest = { audience: audienceData, agentId };
        const result = await this.audienceService.setupAudience(request);

        return {
          success: result.success,
          audienceId: result.audienceId,
          processedAudience: {
            type: 'previous',
            previousListId: audienceData.previousListId,
            count: result.count,
          } as Audience,
          message: result.message,
        };
      }

      throw new Error('Invalid audience type');
    } catch (error) {
      console.error('Audience setup failed:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Audience setup failed',
      };
    }
  }

  async getCampaignById(id: string): Promise<Campaign> {
    try {
      const responseObj = await MrsApi.client.get(`${this.API_BASE_URL}/campaigns/${id}`);

      const response: CampaignResponse = responseObj.data;

      const responseData: Campaign = {
        _id: response._id,
        agent: {
          _id: response.agent.agent_id,
        },
        audience: {
          id: response.audienceId,
        },
        countries: response.countries,
        title: response.title,
        description: response.description,
        schedule: {
          startDate: new Date(response.start_date),
          endDate: new Date(response.end_date),
          startTime: response.start_time,
          endTime: response.end_time,
        },
        pricing: {
          budget: response.max_budget,
          estimatedReach: 0,
          costPerMessage: 0,
          totalCost: 0,
        },
        rbmAgent: {
          id: response._id,
        },
        status: response.status as 'draft' | 'active' | 'completed' | 'scheduled',
        design: {
          id: response.design,
        },
      };
      return responseData;
    } catch (error) {
      throw error;
    }
  }

  async getCampaigns(): Promise<Campaign[]> {
    try {
      const response = await MrsApi.client.get(`${this.API_BASE_URL}/campaigns`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async launchCampaign(
    campaignId: string,
  ): Promise<{ success: boolean; message: string; campaignId?: string; campaignStatus?: string }> {
    try {
      const response = await MrsApi.client.post(`${this.API_BASE_URL}/campaigns/launch`, {
        campaignId,
      });
      return {
        success: true,
        message: response.data.message,
        campaignId: response.data.campaignId,
        campaignStatus: response.data.campaignStatus,
      };
    } catch (error) {
      console.error('Error launching campaign:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to launch campaign',
      };
    }
  }

  async cancelCampaign(
    campaignId: string,
  ): Promise<{ success: boolean; message: string; campaignId?: string; campaignStatus?: string }> {
    try {
      const response = await MrsApi.client.post(`${this.API_BASE_URL}/campaigns/cancel`, {
        campaignId,
      });
      return {
        success: true,
        message: response.data.message,
        campaignId: response.data.campaignId,
        campaignStatus: response.data.campaignStatus,
      };
    } catch (error) {
      console.error('Error cancelling campaign:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to cancel campaign',
      };
    }
  }

  async copyDesignForNewCampaign(
    designId: string,
    data?: object,
  ): Promise<{ success: boolean; data: unknown }> {
    try {
      const response = await MrsApi.client.post(
        `${this.API_BASE_URL}/campaigns/duplicate/${designId}`,
        data,
      );
      return {
        success: true,
        data: response.data?.data?._id,
      };
    } catch (error) {
      console.error('Error duplicating design template:', error);
      return {
        success: false,
        data: null,
      };
    }
  }

  async getCountryPricing(): Promise<CampaignPricing[]> {
    try {
      const response = await MrsApi.client.get(`${this.API_BASE_URL}/rcs-pricing`);
      return response.data;
    } catch (error) {
      console.error('Error fetching country pricing:', error);
      throw error;
    }
  }
}

export const handleCampaignStep = async (currentStep: string, data: any) => {
  const campaignService = CampaignService.getInstance();

  if (currentStep === 'audience-setup') {
    console.log('audience setup step, no campaignId yet');
    console.log('updating campaign---', data);

    try {
      const audienceResult = await campaignService.handleAudienceSetup(data.audience, data.agentId);

      if (audienceResult.success) {
        console.log('Audience setup successful:', audienceResult.message);

        // Store the processed audience data for later use in campaign creation
        return {
          success: true,
          audience: audienceResult.processedAudience,
          audienceId: audienceResult.audienceId,
          message: audienceResult.message,
        };
      } else {
        console.error('Audience setup failed:', audienceResult.message);
        return {
          success: false,
          error: audienceResult.message,
        };
      }
    } catch (error) {
      console.error('Error in audience setup:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Handle other steps...
  return { success: true };
};
