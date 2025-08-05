import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AgentService } from '@/services/agentService';
import { Campaign } from '@/utils/campaignTypes';
import { CampaignAgent } from '@/utils/types';
import { Info, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface RBMSetupStepProps {
  campaign: Partial<Campaign>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack?: () => void;
}

const RBMSetupStep: React.FC<RBMSetupStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  const agentService = useMemo(() => AgentService.getInstance(), []);
  const [agentList, setAgentList] = useState<Partial<CampaignAgent[]>>([]);

  // Initialize state with existing data
  const [agent, setAgent] = useState<Partial<CampaignAgent>>({
    _id: campaign?.agent?._id || '',
    existingAgentId: campaign?.agent?.newAgent ? '' : campaign?.agent?.agent_id,
    newAgentId: campaign?.agent?.newAgent ? campaign?.agent?.agent_id : '',
    newAgent: campaign?.agent?.newAgent || false,
  });

  console.log('RBMSetupStep campaign:', campaign);

  const navigate = useNavigate();

  const getAgents = async () => {
    try {
      const agentsData = await agentService.getAgents();
      const agents: CampaignAgent[] = agentsData.map((a: any) => ({
        _id: a._id,
        existingAgentId: a.agent_id,
      }));
      setAgentList(agents);
    } catch (error) {
      console.error('Error fetching agents:', error);
    }
  };

  useEffect(() => {
    if (campaign.agent) {
      setAgent((prev) => ({
        ...prev,
        _id: campaign.agent._id || '',
        existingAgentId: campaign.agent.newAgent ? '' : campaign.agent._id || '',
        newAgentId: campaign.agent.newAgent ? campaign.agent.agent_id || '' : '',
        newAgent: campaign.agent.newAgent || false,
      }));
    }
  }, [campaign]);

  // useEffect(() => {
  //   if(campaign?.agentId)
  //   {
  //     setSelectedAgent(campaign.agentId);
  //   }
  // },[campaign.agentId]);

  useEffect(() => {
    // Fetch agents when component mounts
    getAgents();
  }, [agentService]);

  const handleNext = async () => {
    // Validate and save RBM agent information
    if (agent.existingAgentId || agent.newAgentId) {
      if (agent.newAgentId) {
        const newAgent = await agentService.createAgent(agent.newAgentId);
        updateCampaign({
          ...campaign,
          agent: {
            _id: newAgent._id,
            agent_id: newAgent.agent_id,
            newAgent: true,
          },
        });
      } else if (agent.existingAgentId) {
        updateCampaign({
          ...campaign,
          agent: {
            _id: agent.existingAgentId,
            agent_id: agent.existingAgentId,
            newAgent: false,
          },
        });
      }
      onNext();
    }
  };

  const handleCreateNewRBMAgent = () => {
    navigate('/brand');
  };

  const handleNewAgent = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAgent((prev) => ({
      ...prev,
      _id: '',
      newAgentId: value,
      existingAgentId: '',
      newAgent: e.target.value !== '',
    }));
  };

  const handleExistingAgentId = (value: string) => {
    setAgent((prev) => ({
      ...prev,
      existingAgentId: value,
      _id: value,
      newAgentId: '',
    }));
  };

  // Extracted value for RBM Agent ID input to avoid nested ternary

  return (
    <div className="space-y-6">
      {/* RBM Agent ID input */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="rbm-agent-id" className="block text-sm font-medium">
            RBM Agent ID*
          </label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="ml-1">
                <Info className="h-4 w-4 " />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Enter your RBM Agent ID manually</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Input
          id="rbm-agent-id"
          value={agent.newAgentId || ''}
          onChange={handleNewAgent}
          className="w-full"
          placeholder="Enter RBM Agent ID"
          disabled={!!agent.existingAgentId}
        />
      </div>

      {/* Or select an RBM Agent ID */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="rbm-agent-select">Or Select an RBM Agent ID*</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="ml-1">
                <Info className="h-4 w-4 " />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Choose from existing RBM Agent IDs</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="flex space-x-2 relative">
          <Select
            value={agent.newAgent ? undefined : agent._id}
            onValueChange={handleExistingAgentId}
            disabled={!!agent.newAgent}
          >
            <SelectTrigger id="rbm-agent-select" className="w-full">
              <SelectValue placeholder="Select an RBM Agent" />
            </SelectTrigger>
            <SelectContent>
              {agentList.map((agent) => (
                <SelectItem key={agent._id} value={agent._id}>
                  {agent.existingAgentId}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {agent.existingAgentId && (
            <button
              type="button"
              className="absolute right-8 top-1/2 -translate-y-1/2 rounded-full p-1 cursor-pointer z-10"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setAgent((prev) => ({
                  ...prev,
                  _id: '',
                  existingAgentId: '',
                  newAgentId: '',
                }));
              }}
              aria-label="Clear selection"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <Separator className="my-3" />

      {/* Create New RBM Brand & Agent button */}
      <div className="mt-0">
        <Button
          variant="outline"
          className="w-full border-dark text-gray-800 hover:bg-gray-50"
          onClick={handleCreateNewRBMAgent}
          disabled={!!agent.existingAgentId || !!agent.newAgentId}
        >
          Create New RBM Brand & Agent
        </Button>

        {/* Create New RBM Agent button */}
        <Button
          variant="outline"
          className="w-full border-dark text-gray-800 hover:bg-gray-50 mt-2"
          onClick={handleCreateNewRBMAgent}
          disabled={!!agent.existingAgentId || !!agent.newAgentId}
        >
          Create Agent (Brand ID Exists)
        </Button>
      </div>

      {/* Navigation buttons */}

      <Button
        className="w-full bg-gray-200 hover:bg-gray-300 bg-primary"
        onClick={handleNext}
        disabled={!agent.existingAgentId && !agent.newAgentId}
        variant="default"
      >
        Next →
      </Button>
    </div>
  );
};

export const RBMSetupStepTitle = 'RBM Setup';
export const RBMSetupStepDescription = (
  <div className="text-sm">
    <p className="text-sm ">
      RBM (Rich Business Messaging) is Google's upgraded SMS experience that lets businesses send
      interactive, branded messages—like images, buttons, and carousels—right to a user's default
      messaging app.
    </p>
    <span className="font-bold">Don't have an RBM Agent?</span>{' '}
    <Link to="/learn-more" className="text-neutral-400 underline">
      Learn more here
    </Link>
    , or{' '}
    <Link to="/support" className="text-neutral-400 underline">
      contact support
    </Link>{' '}
    <span className="">to get help with a setup for your campaign.</span>
  </div>
);

export default RBMSetupStep;
