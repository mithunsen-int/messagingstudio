import {
  CampaignAgentDb,
  CampaignAudienceDb,
  CampaignListItem,
  CampaignPricing,
  CampaignStep,
  CampaignUI,
} from '@/features/campaigns/types/campaign.types';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
// import { CampaignService } from '@/services/campaignService';

interface CampaignState {
  loading: boolean;
  error: string | null;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  campaign: Partial<CampaignUI>;
  campaigns: CampaignListItem[];
  removedCampaignById: (campaignId: string) => void;
  campaignId: string | null;
  agents: CampaignAgentDb[];
  audiencePreviousList: CampaignAudienceDb[] | [];
  countryPricing: CampaignPricing[] | [];
  setStepData: (data: Partial<CampaignUI>) => void;
  initializeCampaign: () => void;
  createOrUpdateCampaign: (step: CampaignStep, data: Partial<CampaignUI>) => Promise<void>;
  completeCampaign: () => Promise<void>;
  setCampaigns: (campaigns: CampaignListItem[]) => void;
  reset: () => void;
  setAll: (data: {
    agents: CampaignAgentDb[];
    audiencePreviousList: CampaignAudienceDb[];
    countryPricing: CampaignPricing[];
  }) => void;
}

export const useCampaignStore = create<CampaignState>()(
  devtools((set, get) => ({
    loading: false,
    error: null,
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    campaign: {},
    campaigns: [],
    campaignId: null,
    agents: [],
    audiencePreviousList: [],
    countryPricing: [],
    initializeCampaign: () => {
      const initialized: Partial<CampaignUI> = {
        title: '',
        description: '',
        countries: [],
        agent: { agentId: '', type: null },
        audience: null,
        schedule: { startDate: '', endDate: '', startTime: '', endTime: '' },
        maxBudget: 0,
        termsAccepted: false,
      };
      set({ campaign: initialized }, false, 'initializeCampaign');
    },

    setStepData: (data) => {
      set(
        (state) => ({
          campaign: { ...state.campaign, ...data },
        }),
        false,
        'setStepData',
      );
    },

    createOrUpdateCampaign: async (step, data) => {
      const { campaign, campaignId } = get();
      const mergedData = { ...campaign, ...data };
      set({ campaign: mergedData }, false, 'createOrUpdateCampaign');

      // const service = CampaignService.getInstance();
      // if (!campaignId && step === 'campaign-setup') {
      //   const created = await service.createCampaign(mapCampaignToAPI(mergedData));
      //   set({ campaignId: created._id }, false, 'createCampaign');
      // } else if (campaignId) {
      //   await service.updateCampaign(campaignId, mapCampaignToAPI(data));
      // }
    },

    completeCampaign: async () => {
      const { campaignId } = get();
      // if (campaignId) {
      //   await CampaignService.getInstance().updateCampaign(campaignId, {
      //     status: 'completed' as CampaignStatus,
      //   });
      // }
    },

    setCampaigns: (campaigns: CampaignListItem[]) => {
      set({ campaigns }, false, 'setCampaigns');
    },

    removedCampaignById: (campaignId: string) => {
      set(
        (state) => ({
          campaigns: state.campaigns.filter((c) => c._id !== campaignId),
        }),
        false,
        'removedCampaignById',
      );
    },

    reset: () => set({ campaign: {}, campaignId: null }, false, 'reset'),
    setAll: ({ agents, audiencePreviousList, countryPricing }) =>
      set({ agents, audiencePreviousList, countryPricing }),
  })),
);
