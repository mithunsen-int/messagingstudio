import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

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
import { Info, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { useCreateAgent } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';
const CampaignAgentSchema = z.object({
  type: z.enum(['input', 'select']).nullable().optional(),
  agentId: z.string().optional(),
  _id: z.string().optional(),
});

type CampaignRBMSetup = z.infer<typeof CampaignAgentSchema>;

interface StepProps {
  onNext: () => void;
}

const RBMSetupStep: React.FC<StepProps> = ({ onNext }) => {
  const navigate = useNavigate();

  const campaign = useCampaignStore((state) => state.campaign);
  const agents = useCampaignStore((state) => state.agents);
  const setStepData = useCampaignStore((state) => state.setStepData);

  const { mutate: createAgent } = useCreateAgent();

  const { handleSubmit, watch, setValue, reset } = useForm<CampaignRBMSetup>({
    resolver: zodResolver(CampaignAgentSchema),
    defaultValues: {
      agentId: campaign?.agent?.agentId || '',
      type: campaign?.agent?.type || null,
      _id: campaign?.agent?._id || '',
    },
  });

  // Handle typing in input to set type to 'input'
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const agentId = e.target.value;
    setValue('agentId', agentId);
    setValue('type', 'input');
  };

  // Handle selecting an agent from the dropdown
  const handleSelectChange = (value: string) => {
    setValue('_id', value);
    setValue('type', 'select');
    const selectedAgent = agents.find((a) => a._id === value);
    if (selectedAgent) {
      setValue('agentId', selectedAgent.agent_id);
    }
  };

  const agentIdValue = watch('agentId');

  console.log('agentIdValue', watch('type'));

  useEffect(() => {
    if (!agentIdValue) {
      setValue('type', null);
    }
  }, [agentIdValue]);

  useEffect(() => {
    if (campaign?.agent) {
      setValue('agentId', campaign.agent.agentId);
      setValue('type', campaign.agent.type);
      setValue('_id', campaign.agent._id || '');
    }
  }, [campaign]);

  // Handle form submit
  const onValid = async (values: CampaignRBMSetup) => {
    if (values.agentId === campaign?.agent?.agentId && values.type === campaign?.agent?.type) {
      onNext();
      return true;
    }
    if (values.type === 'input') {
      const existingAgentI = agents.find((a) => a.agent_id === values.agentId);
      if (existingAgentI) {
        setStepData({
          agent: {
            _id: existingAgentI._id,
            agentId: existingAgentI.agent_id,
            type: 'input',
          },
        });
      } else if (values.agentId !== campaign?.agent?.agentId) {
        createAgent({ agentId: values.agentId });
      }
    } else if (values.type === 'select') {
      const existingAgent = agents.find((a) => a._id === values._id);
      setStepData({
        agent: {
          _id: existingAgent?._id || '',
          agentId: existingAgent?.agent_id || '',
          type: 'select',
        },
      });
    }
    onNext();
  };

  // Reset handler
  const handleClear = () => {
    reset({
      agentId: '',
      type: null,
    });
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onValid)}>
      {/* Manual Input Field */}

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
          id="agentId"
          className="w-full"
          value={watch('type') === 'input' ? watch('agentId') : ''}
          onChange={handleInputChange}
          placeholder="Enter RBM Agent ID"
          disabled={watch('type') === 'select'}
        />
      </div>

      {/* Select Dropdown */}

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
            value={watch('type') === 'select' ? watch('_id') : ''}
            disabled={watch('type') === 'input'}
            onValueChange={handleSelectChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an agent" />
            </SelectTrigger>
            <SelectContent>
              {agents.map((a) => (
                <SelectItem key={a._id} value={a._id}>
                  {a.agent_id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Cross Button to Reset */}
          {watch('type') === 'select' && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-8 top-1/2 -translate-y-1/2"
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
          onClick={() => navigate('/brand')}
          disabled={!!watch('agentId') && watch('type') !== null}
        >
          Create New RBM Brand & Agent
        </Button>

        {/* Create New RBM Agent button */}
        <Button
          variant="outline"
          className="w-full border-dark text-gray-800 hover:bg-gray-50 mt-2"
          onClick={() => navigate('/brand')}
          disabled={!!watch('agentId') && watch('type') !== null}
        >
          Create Agent (Brand ID Exists)
        </Button>
      </div>

      {/* Navigation buttons */}

      <Button
        className="w-full bg-gray-200 hover:bg-gray-300 bg-primary"
        type="submit"
        disabled={!watch('agentId')}
        variant="default"
      >
        Next →
      </Button>
    </form>
  );
};

export default RBMSetupStep;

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
