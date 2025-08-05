import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { campaignService } from '../service/campaignApi';
import { commonService } from '../service/commonApi';
import { useCampaignStore } from '../store/campaignStore';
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

export const QUERY_KEYS = {
  CAMPAIGNS: 'campaigns',
  CAMPAIGN: 'campaign',
  CAMPAIGN_CREATE_AGENT: 'campaign-create-agent',
  CAMPAIGN_CREATE_AUDIENCE_FILE: 'campaign-create-audience-file',
  FOLDER_LIST: 'folder-list',
} as const;

export const useCampaign = (id: string, options?: UseQueryOptions<CreateCampaignResponse>) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGN, id],
    queryFn: () => campaignService.getCampaign(id),
    enabled: !!id, // Only run if id exists
    ...options,
  });
};

export const useCreateCampaign = (
  options?: UseMutationOptions<CreateCampaignResponse, Error, CreateCampaignRequest>,
) => {
  const queryClient = useQueryClient();
  const setStepData = useCampaignStore((state) => state.setStepData);

  return useMutation({
    mutationFn: campaignService.createCampaign,
    onSuccess: (data) => {
      setStepData({
        _id: data._id,
      });
    },
    ...options,
  });
};

export const useUpdateCampaign = (
  id: string,
  options?: UseMutationOptions<CreateCampaignResponse, Error, UpdateCampaignRequest>,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [QUERY_KEYS.CAMPAIGN, id, 'update'],
    mutationFn: (data) => campaignService.updateCampaign(id, data),
    ...options,
  });
};

export const useCampaigns = (
  params?: QueryParams,
  options?: UseQueryOptions<CampaignListItem[]>,
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGNS, params],
    queryFn: () => campaignService.getCampaigns(params),
    ...options,
  });
};

export const useCampaignCreateData = () => {
  const setAll = useCampaignStore((s) => s.setAll);

  const { data, isSuccess } = useQuery<{
    agents: CampaignAgentDb[];
    audiencePreviousList: CampaignAudienceDb[];
    countryPricing: CampaignPricing[];
  }>({
    queryKey: ['campaigns-create-data'],
    queryFn: async () => {
      const [agents, audiencePreviousList, countryPricing] = await Promise.all([
        campaignService.getAgents(),
        campaignService.getAudiences(),
        campaignService.getCountryPricing(),
      ]);
      return { agents, audiencePreviousList, countryPricing };
    },
  });

  useEffect(() => {
    if (isSuccess && data) {
      setAll({
        agents: data.agents,
        audiencePreviousList: data.audiencePreviousList,
        countryPricing: data.countryPricing,
      });
    }
  }, [isSuccess, data, setAll]);

  return { data, isSuccess };
};

export const useCreateAgent = (
  options?: UseMutationOptions<CampaignAgentDb, Error, { agentId: string }>,
) => {
  const setStepData = useCampaignStore((state) => state.setStepData);
  const queryClient = useQueryClient();

  return useMutation<CampaignAgentDb, Error, { agentId: string }>({
    mutationKey: [QUERY_KEYS.CAMPAIGN_CREATE_AGENT],
    mutationFn: ({ agentId }) => campaignService.createAgent(agentId),
    ...options,
    onSuccess: (data) => {
      setStepData({
        agent: {
          _id: data._id,
          agentId: data.agent_id,
          type: 'input',
        },
      });
    },
  });
};

export const useAudienceFileUpload = (
  options?: UseMutationOptions<{ audienceId: string }, Error, { file: File; agentId: string }>,
) => {
  const setStepData = useCampaignStore((state) => state.setStepData);
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [QUERY_KEYS.CAMPAIGN_CREATE_AUDIENCE_FILE],
    mutationFn: ({ file, agentId }) => campaignService.uploadAudienceFile(file, agentId),
    ...options,
    onSuccess: (data, variables) => {
      setStepData({
        audience: {
          _id: data.audienceId,
          type: 'file',
          file: variables.file,
        },
      });
    },
  });
};

export const useAudianceManualNumbers = (
  options?: UseMutationOptions<
    { audienceId: string },
    Error,
    { numbers: string[]; agentId: string }
  >,
) => {
  const setStepData = useCampaignStore((state) => state.setStepData);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ numbers, agentId }) => campaignService.uploadManualAudience(numbers, agentId),
    ...options,
    onSuccess: (data, variables) => {
      setStepData({
        audience: {
          _id: data.audienceId,
          type: 'manual',
          manual: variables.numbers,
        },
      });
    },
  });
};

export const usePaginatedAudiences = (
  audienceId: string,
  params?: QueryParams,
  enabled: boolean = false,
  options?: UseQueryOptions<PaginatedResponse<PhoneNumber[]>>,
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGNS, 'audiences', audienceId, params],
    queryFn: () => campaignService.getPaginatedAudiencesMsisdns(audienceId, params),
    enabled,
    ...options,
  });
};

export const useDeleteMsisdnFromAudience = (
  options?: UseMutationOptions<
    { success: boolean; deletedCount: number; message: string },
    Error,
    { audienceId: string; msisdn: string[]; params?: QueryParams }
  >,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ audienceId, msisdn, params }) =>
      campaignService.deleteMsisdnFromAudience(audienceId, msisdn),
    ...options,
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CAMPAIGNS, 'audiences', variables.audienceId, variables.params],
      });
      if (options?.onSuccess) {
        options.onSuccess(data, variables, context);
      }
    },
  });
};

export const useAudienceStatsById = (
  audienceId: string,
  enabled: boolean = false,
  options?: UseQueryOptions<{
    id: string;
    rbmEnabledNumbers: number;
    nonRbmEnabledNumbers: number;
    totalNumbers: number;
    countries: string[];
  }>,
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGNS, 'audiences', audienceId, 'stats'],
    queryFn: () => campaignService.getAudienceStatsById(audienceId),
    enabled: !!audienceId && enabled,
    ...options,
  });
};

export const useCampaignDesigns = (options?: UseQueryOptions<CampaignDesign[]>) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGNS, 'designs'],
    queryFn: () => campaignService.getDesigns(),
    ...options,
  });
};

export const useCampaignDesignById = (
  designId: string,
  options?: UseQueryOptions<CampaignDesignData>,
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CAMPAIGNS, 'designs', designId],
    queryFn: () => campaignService.getDesignById(designId),
    ...options,
  });
};

export const useRemoveCampaign = (options?: UseMutationOptions<void, Error, string>) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId) => campaignService.removeCampaign(campaignId),
    ...options,
    onSuccess: (data, campaignId) => {
      const removedCampaignById = useCampaignStore.getState().removedCampaignById;
      removedCampaignById(campaignId);
    },
  });
};

export const useCloneCampaign = (
  options?: UseMutationOptions<
    { success: boolean; message: string; campaignId: string },
    Error,
    { id: string; title: string; description: string; folderId?: string }
  >,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title, description, folderId }) =>
      campaignService.cloneCampaign(id, title, description, folderId),
    ...options,
  });
};

export const useMoveCampaignToFolder = (
  options?: UseMutationOptions<
    { success: boolean; message: string; campaignId: string },
    Error,
    { id: string; folderId?: string }
  >,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, folderId }) => campaignService.moveCampaignToFolder(id, folderId),
    ...options,
  });
};

export const useCreateFolder = (
  options?: UseMutationOptions<{ _id: string }, Error, { name: string; folder?: string }>,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, folder }) => commonService.createFolder(name, folder),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.FOLDER_LIST],
      });
    },
    ...options,
  });
};

export const useGetFolders = (options?: UseQueryOptions<{ _id: string; name: string }[]>) => {
  return useQuery({
    queryKey: [QUERY_KEYS.FOLDER_LIST],
    queryFn: () => commonService.getFolders(),
    ...options,
  });
};

export const useUpdateFolderById = (
  options?: UseMutationOptions<
    { _id: string; name: string },
    Error,
    { id: string; name: string; parent?: string; deleted?: boolean }
  >,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name, parent, deleted }) =>
      commonService.updateFolder(id, name, parent, deleted),
    ...options,
  });
};

export const useDeleteFolder = (
  options?: UseMutationOptions<{ success: boolean; message: string }, Error, { id: string }>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }) => commonService.deleteFolder(id),
    ...options,
  });
};

export const useTestRcs = (options?: UseMutationOptions<TestRcsResponse, Error, TestRcsParams>) => {
  // const queryClient = useQueryClient();

  return useMutation({
    mutationFn: campaignService.testRcs,

    ...options,
  });
};
