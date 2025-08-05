import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCampaignDesigns, useUpdateCampaign } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';
import StepNavigation from './StepNavigation';

interface CampaignContentStepProps {
  onNext: () => void;
  onBack: () => void;
}

const CampaignContentStep: React.FC<CampaignContentStepProps> = ({ onNext, onBack }) => {
  const campaign = useCampaignStore((state) => state.campaign);
  const [selectedDesign, setSelectedDesign] = useState<string | undefined>(campaign.design);
  const setStepData = useCampaignStore((state) => state.setStepData);
  const { mutate: updateCampaign } = useUpdateCampaign(campaign._id || '');

  const { data: designs, isSuccess: isDesignsSuccess } = useCampaignDesigns();

  const handleNext = (check: boolean = true) => {
    if (!check) onNext();

    setStepData({
      design: selectedDesign,
    });

    updateCampaign({
      design: selectedDesign,
    });

    onNext();
  };

  const isNextDisabled = !selectedDesign;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Loading State */}
      {!isDesignsSuccess && <div className="text-center py-4">Loading designs...</div>}

      {/* Select Previous List */}
      <div className="clear-both">
        <div className="flex items-center mb-2 justify-between">
          <span className="text-sm font-medium">RCS Design & Dialog Structure*</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger className="ml-1">
                <Info className="h-4 w-4 text-gray-400" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Select a previously used contact list</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Select
          value={selectedDesign || ''}
          onValueChange={(value) => {
            const selected = designs.find((design) => design._id === value);
            setSelectedDesign(selected._id);
          }}
          disabled={!isDesignsSuccess || designs.length === 0}
        >
          <SelectTrigger className="bg-white border border-gray-200">
            <SelectValue
              placeholder={
                designs?.length === 0 && !isDesignsSuccess
                  ? 'No design available'
                  : 'Select from your designs'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {designs?.length === 0 && !isDesignsSuccess
              ? null
              : designs?.map((list) => (
                  <SelectItem key={list._id} value={list._id}>
                    {list.name}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>

      <Separator className="my-4" />

      {/* Navigation Buttons */}
      <StepNavigation onBack={onBack} onNext={handleNext} isNextDisabled={isNextDisabled} />

      {/* Design Preview */}
      <div className="text-center mt-3">
        <Link
          onClick={() => handleNext(false)}
          to={'#'}
          className="text-sm text-muted-foreground underline"
        >
          Continue Without Design (can always be edited)
        </Link>
      </div>
    </div>
  );
};

export default CampaignContentStep;
