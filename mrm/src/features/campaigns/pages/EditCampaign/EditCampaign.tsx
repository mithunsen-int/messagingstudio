import {
  CAMPAIGN_STEPS,
  CampaignStep,
  CampaignUI,
} from '@/features/campaigns/types/campaign.types';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import RBMSetupStep, {
  RBMSetupStepDescription,
} from '@/features/campaigns/components/RBMSetupStep';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import AudienceSetupStep from '@/features/campaigns/components/AudienceSetupStep';
import CampaignSetupStep from '@/features/campaigns/components/CampaignSetupStep';
import CheckYourAudienceStep from '@/features/campaigns/components/CheckYourAudienceStep';
import ReleaseScheduleStep from '@/features/campaigns/components/ReleaseScheduleStep';
import { X } from 'lucide-react';
import CampaignCompleteStep, {
  CampaignCompleteStepDescription,
} from '../../components/CampaignCompleteStep';
import CampaignContentStep from '../../components/CampaignContentStep';
import CampaignPricingStep from '../../components/CampaignPricingStep';
import ReviewStep from '../../components/ReviewStep';
import { useCampaign, useCampaignCreateData } from '../../hooks/useCampaign';
import { useCampaignStore } from '../../store/campaignStore';
import './EditCampaign.scss';

const EditCampaign: React.FC = () => {
  const navigate = useNavigate();
  const { id: campaignId } = useParams();

  const { isSuccess } = useCampaignCreateData();
  const { data: campaignResp, isLoading } = useCampaign(campaignId);
  const setStepData = useCampaignStore((state) => state.setStepData);

  useEffect(() => {
    if (isSuccess) {
      if (campaignResp) {
        const campaignData: CampaignUI = {
          _id: campaignId,
          title: campaignResp?.title || '',
          agent: {
            _id: campaignResp?.agentId || '',
            type: 'select',
            agentId: 's',
          },
          audience: {
            type: 'previous',
            _id: campaignResp?.audienceId || '',
          },
          description: campaignResp?.description || '',
          design: campaignResp?.design || '',
          countries: campaignResp?.countries || [],
          schedule: {
            startDate: campaignResp?.startDate || '',
            endDate: campaignResp?.endDate || '',
            startTime: campaignResp?.startTime || '',
            endTime: campaignResp?.endTime || '',
          },
          maxBudget: campaignResp?.maxBudget || 0,
          termsAccepted: campaignResp?.termsAccepted || false,
        };

        setStepData(campaignData);
      }
    }
  }, [campaignResp, isSuccess]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentStep = CAMPAIGN_STEPS[currentStepIndex];
  const nextStep = () => {
    console.log('Current step:', currentStepIndex, currentStep);
    if (currentStepIndex < CAMPAIGN_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleClose = () => navigate('/');

  const renderStep = () => {
    switch (currentStep) {
      case 'rbm-setup':
        return <RBMSetupStep onNext={nextStep} />;
      case 'audience-setup':
        return <AudienceSetupStep onBack={prevStep} onNext={nextStep} type="create" />;
      case 'campaign-setup':
        return <CampaignSetupStep onBack={prevStep} onNext={nextStep} />;
      case 'check-your-audience':
        return <CheckYourAudienceStep onBack={prevStep} onNext={nextStep} />;
      case 'release-schedule':
        return <ReleaseScheduleStep onBack={prevStep} onNext={nextStep} />;
      case 'campaign-content':
        return <CampaignContentStep onBack={prevStep} onNext={nextStep} />;
      case 'campaign-pricing':
        return <CampaignPricingStep onBack={prevStep} onNext={nextStep} />;
      case 'review':
        return <ReviewStep onBack={prevStep} onNext={nextStep} />;
      case 'campaign-complete':
        return <CampaignCompleteStep />;
      default:
        return null;
    }
  };

  const getStepTitle = (step: CampaignStep): string => {
    switch (step) {
      case 'audience-setup':
        return 'Audience Setup';
      case 'rbm-setup':
        return 'RBM Setup';
      case 'campaign-setup':
        return 'Campaign Setup';
      case 'check-your-audience':
        return 'Check Your Audience';
      case 'release-schedule':
        return 'Release Schedule';
      case 'campaign-content':
        return 'Campaign Content';
      case 'campaign-pricing':
        return 'Campaign Pricing';
      case 'review':
        return 'Review';
      case 'campaign-complete':
        return 'Done!';
    }
  };

  const getStepDescription = (step: CampaignStep): string | JSX.Element => {
    switch (step) {
      case 'audience-setup':
        return 'Select your target audience based on demographics with filters to ensure your campaign reaches the right people.';
      case 'rbm-setup':
        return RBMSetupStepDescription;
      case 'campaign-setup':
        return 'Define the basic details of your campaign, such as its title, type, and language. This ensures your campaign is properly categorized and ready for the next stages.';
      case 'check-your-audience':
        return "Confirm the phone numbers you'll send your RCS campaign to. You can see if each number is RBM-enabled, check the country code, and filter or select specific numbers as needed. It's a quick final check to make sure your message reaches the right people before moving on.";
      case 'release-schedule':
        return 'Plan when your campaign will go live. Choose start and end dates, as well as specific times, to schedule your campaign for maximum impact across time.';
      case 'campaign-content':
        return 'Select the RCS design to use for your campaign messages.';
      case 'campaign-pricing':
        return 'Set your campaign budget and review the pricing details.';
      case 'review':
        return 'Review all campaign details before finalizing.';
      case 'campaign-complete':
        return CampaignCompleteStepDescription;
    }
  };

  if (!isSuccess) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="campaign-page-container">
      <div
        className={`campaign-card w-full transition-all duration-300 p-[17px] ${
          currentStep === 'check-your-audience' ? '!max-w-full ' : ''
        }`}
      >
        <div className="relative">
          <div className="clear-both">
            <div className="flex items-center space-x-2 justify-between">
              <div className="w-11/12">
                <h1 className="font-semibold leading-none text-base inline mr-2 ">
                  [{currentStepIndex}] {getStepTitle(currentStep)}
                </h1>
                <Badge variant="default" className="rounded-full">
                  {' '}
                  RCS Campaign
                </Badge>
              </div>

              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="text-sm mb-2 float-none text-neutral-400 mt-2">
              {getStepDescription(currentStep)}
            </div>

            <div className="absolute top-6 right-6"></div>
          </div>

          <Separator className="my-3" />
        </div>

        {!isLoading && campaignResp && (
          <div className={`transition-all duration-300 `}>{renderStep()}</div>
        )}
      </div>
    </div>
  );
};

export default EditCampaign;
