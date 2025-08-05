import React, { useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import TooltipComponent from '@/components/common/TooltipComponent';
import { Separator } from '@/components/ui/separator';
import SelectSearch from '@/components/ui/select-search';
import StepNavigation from '../../campaign/StepNavigation';
import { Agent } from '@/types/customBrand';

interface AgentSetupStepProps {
  brandID?: string;
  handleAgentComplete?: (complete: boolean) => void;
  agentData?: Partial<Agent>;
  setAgentData?: (data: Partial<Agent>) => void;
}

const AgentSetupStep: React.FC<AgentSetupStepProps> = ({
  brandID = '',
  handleAgentComplete = (complete: boolean) => {},
  agentData,
  setAgentData = (data: Partial<Agent>) => {},
}) => {

  useEffect(() => {
      const isComplete =
        Boolean(agentData.name?.trim()) &&
        Boolean(agentData.description?.trim()) &&
        Boolean(agentData.region?.trim()) &&
        Boolean(agentData.category?.trim()) &&
        Boolean(agentData.usecase?.trim()) &&
        Boolean(agentData.email?.trim()) &&
        Boolean(agentData.phone?.trim());

  
      handleAgentComplete(isComplete);
    }, [agentData, handleAgentComplete]);

  return (
    <div className="space-y-6">
      <div className="space-y-4 mb-1">
        <div className="space-y-2 opacity-30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-5 text-slate-900 ">Brand ID</span>
            <span className="text-sm font-normal leading-5 text-slate-900 text-right">
              {brandID}
            </span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-name" className="text-sm font-medium leading-5 text-slate-900">
              Agent Name*
            </Label>
            <TooltipComponent text={'Agent Name'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-name"
              value={agentData.name ?? ''}
              onChange={(e) => setAgentData({ ...agentData, name: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="brand-description"
              className="text-sm font-medium leading-5 text-slate-900"
            >
              Agent Description*
            </Label>
            <TooltipComponent text={'Brand Description'} />
          </div>
          <div className="flex space-x-2">
            <Textarea
              id="brand-description"
              value={agentData.description ?? ''}
              onChange={(e) => setAgentData({ ...agentData, description: e.target.value })}
              rows={3}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="brand-privacy-policy"
              className="text-sm font-medium leading-5 text-slate-900"
            >
              Agent Region*
            </Label>
            <TooltipComponent text={'Agent Region'} />
          </div>
          <div className="flex space-x-2">
            <SelectSearch
              options={[
                { value: 'north-america', label: 'North America' },
                { value: 'europe', label: 'Europe' },
                { value: 'asia', label: 'Asia' },
                { value: 'australia', label: 'Australia' },
              ]}
              value={agentData.region ?? ''}
              onValueChange={(value) => {
                setAgentData({ ...agentData, region: value });
              }}
              placeholder="Select Agent Region"
              searchPlaceholder="Search Region..."
              className="text-sm font-normal leading-6 text-foreground font-['Inter'] w-full"
              emptyMessage="No Region match your search."
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-terms" className="text-sm font-medium leading-5 text-slate-900">
              Billing Category*
            </Label>
            <TooltipComponent text={'Billing Category'} />
          </div>
          <div className="flex space-x-2">
            <SelectSearch
              options={[
                { value: 'promotional', label: 'Promotional' },
                { value: 'transactional', label: 'Transactional' },
                { value: 'marketing', label: 'Marketing' },
                { value: 'support', label: 'Support' },
              ]}
              value={agentData.category ?? ''}
              onValueChange={(value) => {
                setAgentData({ ...agentData, category: value });
              }}
              placeholder="Select Billing Category"
              searchPlaceholder="Search Billing Category..."
              className="text-sm font-normal leading-6 text-foreground font-['Inter'] w-full"
              emptyMessage="No Billing Category match your search."
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-terms" className="text-sm font-medium leading-5 text-slate-900">
              Usecase*
            </Label>
            <TooltipComponent text={'Billing Category'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-terms"
              value={agentData.usecase ?? ''}
              onChange={(e) => setAgentData({ ...agentData, usecase: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-terms" className="text-sm font-medium leading-5 text-slate-900">
              Contact Email*
            </Label>
            <TooltipComponent text={'Billing Category'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-terms"
              type='email'
              value={agentData.email ?? ''}
              onChange={(e) => setAgentData({ ...agentData, email: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="brand-terms" className="text-sm font-medium leading-5 text-slate-900">
              Contact Phone Number*
            </Label>
            <TooltipComponent text={'Billing Category'} />
          </div>
          <div className="flex space-x-2">
            <Input
              id="brand-terms"
              type='tel'
              value={agentData.phone ?? ''}
              onChange={(e) => setAgentData({ ...agentData, phone: e.target.value })}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export const AgentSetupStepDescription = (
  <div className="text-sm font-normal leading-5 text-neutral-400">
    Configure your agent’s core details, messaging use case, and compliance information.
  </div>
);

export default AgentSetupStep;
