import StepNavigation from '@/components/features/campaign/StepNavigation';
import { MultiSelect } from '@/components/MultiSelect';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateCampaign, useUpdateCampaign } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';

const CampaignSetupSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  _id: z.string().optional(),
  countries: z.array(z.string()).min(1, 'At least one country must be selected'),
});

type CampaignSetup = z.infer<typeof CampaignSetupSchema>;

interface CampaignSetupStepProps {
  onNext: () => void;
  onBack: () => void;
}

const CampaignSetupStep: React.FC<CampaignSetupStepProps> = ({ onNext, onBack }) => {
  const { campaign, setStepData, countryPricing } = useCampaignStore();
  const { mutate: createCampaign } = useCreateCampaign();
  const { mutate: updateCampaign } = useUpdateCampaign(campaign._id || '');

  const { handleSubmit, watch, setValue, reset, register } = useForm<CampaignSetup>({
    resolver: zodResolver(CampaignSetupSchema),
    defaultValues: {
      title: campaign.title || '',
      description: campaign.description || '',
      countries: campaign.countries || [],
    },
  });

  const countryOptions = countryPricing.reduce((acc, country) => {
    acc.push({
      label: country.countryName,
      value: country.countryId,
    });
    return acc;
  }, [] as { label: string; value: string }[]);

  const handleNext = () => {
    // handleSubmit(onSubmit)();
    // return false; // Prevent default form submission
  };

  const handleBack = () => {
    setStepData({
      title: watch('title'),
      description: watch('description'),
      countries: watch('countries'),
    });
    onBack();
  };

  const onSubmit: SubmitHandler<CampaignSetup> = (data) => {
    const campaignData = {
      title: data.title,
      description: data.description,
      countries: data.countries,
      agentId: campaign.agent?._id || '',
      audienceId: campaign.audience?._id || '',
    };
    setStepData({
      title: data.title,
      description: data.description,
      countries: data.countries,
    });
    if (campaign._id) {
      updateCampaign(campaignData);
    } else {
      createCampaign(campaignData);
    }
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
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
              <Input
                id="campaign-title"
                value={watch('title')}
                {...register('title', { required: true })}
              />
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
                value={watch('description')}
                {...register('description', { required: true })}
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
                onValueChange={(value) => setValue('countries', value)}
                defaultValue={watch('countries')}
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
          onBack={handleBack}
          onNext={null}
          isNextDisabled={
            !watch('title') || !watch('description') || watch('countries').length === 0
          }
        />
      </div>
    </form>
  );
};

export default CampaignSetupStep;
