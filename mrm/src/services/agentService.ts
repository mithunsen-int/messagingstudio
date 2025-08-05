import { CampaignAgentDb } from '@/features/campaigns/types/campaign.types';
import { MrsApi } from '@/utils/MrsApi';

export class AgentService {
  private static instance: AgentService;
  private constructor() {}

  private readonly API_BASE_URL = MrsApi.baseUrl;

  public static getInstance(): AgentService {
    if (!AgentService.instance) {
      AgentService.instance = new AgentService();
    }
    return AgentService.instance;
  }

  async getAgents(): Promise<CampaignAgentDb[]> {
    try {
      const response = await MrsApi.client.get(`${this.API_BASE_URL}/campaign/agents`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async createAgent(agentId: string): Promise<CampaignAgentDb> {
    try {
      const response = await MrsApi.client.post(`${this.API_BASE_URL}/campaign/agents`, {
        agent_id: agentId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getAgentById(id: string): Promise<CampaignAgentDb> {
    try {
      const response = await MrsApi.client.get(`${this.API_BASE_URL}/agents/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}
