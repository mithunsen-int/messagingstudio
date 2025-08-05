import StepNavigation from '@/components/features/campaign/StepNavigation';
import { MultiSelect } from '@/components/MultiSelect';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import countriesData from '@/data/countries.json';
import { CountryManager } from '@/lib/CountryManager';
import { Campaign } from '@/utils/campaignTypes';
import { Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface CampaignSetupStepProps {
  campaign: Partial<Campaign>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack: () => void;
}

const CampaignSetupStep: React.FC<CampaignSetupStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  const [title, setTitle] = useState<string>(campaign.title || '');
  const [description, setDescription] = useState<string>(campaign.description || '');
  const [selectedCountries, setSelectedCountries] = useState<string[]>(campaign.countries || []);

  useEffect(() => {
    // Reset state when audienceId changes
    if (campaign.countries.length > 0) {
      setSelectedCountries(campaign.countries);
    }
  }, [campaign.countries]);

  const countryManager = new CountryManager(countriesData);
  // const countryList = countryManager.getAllCountries();
  const countryList = [
    { code: 'AT', name: 'Austria' },
    { code: 'DE', name: 'Germany' },
    { code: 'GR', name: 'Greece' },
    { code: 'GB', name: 'United Kingdom of Great Britain and Northern Ireland' },
    { code: 'US', name: 'United States of America' },
    { code: 'NG', name: 'Nigeria' },
  ];
  const countryOptions = countryList.reduce((acc, country) => {
    acc.push({
      label: country.name,
      value: country.code,
    });
    return acc;
  }, [] as { label: string; value: string }[]);

  const handleNext = () => {
    updateCampaign({
      title,
      description,
      countries: selectedCountries,
    });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 mb-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="rbm-agent-select" className="block text-sm font-medium">
              Campaign Title*
            </Label>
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
          <div className="flex space-x-2">
            <Input id="campaign-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="campaign-description">Campaign Description*</Label>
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
          <div className="flex space-x-2">
            <Textarea
              id="campaign-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="countries">Select Countries to Target*</Label>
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
          <div className="flex space-x-2">
            <MultiSelect
              className="shadow-none"
              options={countryOptions}
              onValueChange={setSelectedCountries}
              defaultValue={selectedCountries}
              placeholder="Search countries"
              variant="inverted"
              maxCount={3}
              initialVisibleItems={5}
              maxSearchResults={5}
            />
          </div>
        </div>
      </div>

      <Separator className="my-3" />

      <StepNavigation
        onBack={onBack}
        onNext={handleNext}
        isNextDisabled={!title || !description || selectedCountries.length === 0}
      />
    </div>
  );
};

export default CampaignSetupStep;
