import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Campaign } from '@/utils/campaignTypes';
import { MrsApi } from '@/utils/MrsApi';
import { Design } from '@/utils/types';
import { Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StepNavigation from '../StepNavigation';

interface CampaignContentStepProps {
  campaign: Partial<Campaign>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack: () => void;
}

const CampaignContentStep: React.FC<CampaignContentStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  const [selectedDesign, setSelectedDesign] = useState<{ id: string; name?: string } | undefined>({
    id: campaign.design?.id ? campaign.design.id : null,
  });
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    console.log('campaign', campaign);
    if (campaign?.design && designs.length > 0 && Array.isArray(designs)) {
      const designSelected = designs.find((design) => design._id === campaign.design.id);
      if (designSelected) {
        setSelectedDesign({
          id: designSelected._id,
          name: designSelected.name,
        });
      }
    }
  }, [campaign.design, designs]);

  // Fetch designs from API
  useEffect(() => {
    setLoading(true);
    MrsApi.getDesigns()
      .then((data) => {
        if (Array.isArray(data)) {
          setDesigns(data);
        } else {
          setDesigns([]);
        }
      })
      .catch(() => setDesigns([]))
      .finally(() => setLoading(false));
  }, []);

  const handleNext = () => {
    updateCampaign({
      design: selectedDesign,
    });
    onNext();
  };

  const isNextDisabled = !selectedDesign;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Loading State */}
      {loading && <div className="text-center py-4">Loading designs...</div>}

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
          value={selectedDesign?.id || ''}
          onValueChange={(value) => {
            const selected = designs.find((design) => design._id === value);
            setSelectedDesign({
              id: selected._id,
              name: selected.name,
            });
          }}
          disabled={loading || designs.length === 0}
        >
          <SelectTrigger className="bg-white border border-gray-200">
            <SelectValue
              placeholder={
                designs.length === 0 && !loading
                  ? 'No design available'
                  : 'Select from your designs'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {designs.length === 0 && !loading
              ? null
              : designs.map((list) => (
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
          to={
            campaign._id
              ? `/campaigns/${campaign._id}/edit/campaign-pricing`
              : '/create-campaign/campaign-pricing'
          }
          className="text-sm text-muted-foreground underline"
        >
          Continue Without Design (can always be edited)
        </Link>
      </div>
    </div>
  );
};

export default CampaignContentStep;
