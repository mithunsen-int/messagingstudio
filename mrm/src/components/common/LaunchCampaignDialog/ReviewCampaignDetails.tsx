import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { CampaignListItem } from '@/features/campaigns/types/campaign.types';
import { AudienceService } from '@/services/audienceService';
import { Check } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface ReviewStepProps {
  campaign: CampaignListItem;
  onLunch: () => void;
}

const ReviewCampaignDetails: React.FC<ReviewStepProps> = ({ campaign, onLunch }) => {
  // Track expanded accordion items
  const [openItems, setOpenItems] = useState<string[]>([]);
  const [audienceRecipientsCount, setAudienceRecipientsCount] = useState<number>(0);

  const audianceService = AudienceService.getInstance();

  useEffect(() => {
    getAudianceRecipientsCount();
  }, [campaign.audience]);

  // Handle completing the campaign setup
  const handleComplete = () => {
    console.log('Submitting campaign:', campaign);
  };

  // Toggle accordion item
  const toggleAccordion = (value: string) => {
    if (openItems.includes(value)) {
      // Close the currently open item
      setOpenItems([]);
    } else {
      // Open the selected item and close others
      setOpenItems([value]);
    }
  };

  const getAudianceRecipientsCount = () => {
    audianceService
      .getTotalCountByAudienceId(campaign.audience?._id || '')
      .then((count) => {
        setAudienceRecipientsCount(count);
      })
      .catch((error) => {
        console.error('Error fetching audience recipients count:', error);
        setAudienceRecipientsCount(0);
      });
  };

  // Format time for display
  const formatTime = (time?: string) => {
    if (!time) return '';
    return time;
  };

  return (
    <div className="space-y-6 review-step w-full">
      <div className="space-y-5">
        {/* Review Accordion Sections */}
        <Accordion type="multiple" value={openItems} className="space-y-2">
          {/* RBM Setup Section */}
          <AccordionItem value="rbm-setup" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('rbm-setup')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]<span className="font-medium ml-1">RBM Setup</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">RBM Agent ID</span>
                  <span className="text-sm font-medium">{campaign._id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">RBM Agent Name</span>
                  <span className="text-sm font-medium">{campaign.title}</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Campaign Setup Section */}
          <AccordionItem value="campaign-setup" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('campaign-setup')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]
                <span className="font-medium ml-1">Campaign Setup</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Campaign Name</span>
                  <span className="text-sm font-medium">{campaign.title || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Description</span>
                  <span className="text-sm font-medium">{campaign.description || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Target Countries</span>
                  <span className="text-sm font-medium">
                    {campaign.countries && campaign.countries.length > 0
                      ? campaign.countries.join(', ')
                      : 'Not set'}
                  </span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Audience Targeting Section */}
          <AccordionItem value="audience-targeting" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('audience-targeting')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]
                <span className="font-medium ml-1">Audience Targeting</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Audience Name</span>
                  <span className="text-sm font-medium">
                    {campaign.audience?.name ? campaign.audience.name : 'Not set'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Recipients Count</span>
                  <span className="text-sm font-medium">{audienceRecipientsCount} MSISDNs</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Release Schedule Section */}
          <AccordionItem value="release-schedule" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('release-schedule')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]
                <span className="font-medium ml-1">Release Schedule</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Start Date</span>
                  <span className="text-sm font-medium">{campaign.startDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">End Date</span>
                  <span className="text-sm font-medium">{campaign.endDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Time Window</span>
                  <span className="text-sm font-medium">
                    {formatTime(campaign.startTime)} - {formatTime(campaign.endTime)}
                  </span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Campaign Content Section */}
          <AccordionItem value="campaign-content" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('campaign-content')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]
                <span className="font-medium ml-1">Campaign Content</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Design Name</span>
                  <span className="text-sm font-medium">{campaign.design?.name || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Bot Profile</span>
                  <span className="text-sm font-medium">
                    {campaign.design?.bot_name || 'Not set'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Platform</span>
                  <span className="text-sm font-medium">{campaign.design?.platform || 'RCS'}</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Campaign Pricing Section */}
          <AccordionItem value="campaign-pricing" className="accordian-item overflow-hidden">
            <AccordionTrigger
              onClick={() => toggleAccordion('campaign-pricing')}
              className="py-3 flex items-center justify-between w-full m-0"
            >
              <div className="flex items-center">
                [<Check className="h-5 w-5" />]
                <span className="font-medium ml-1">Campaign Pricing</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Max Budget</span>
                  <span className="text-sm font-medium">${campaign.maxBudget || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Cost Per Message</span>
                  <span className="text-sm font-medium">$1</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Estimated Reach</span>
                  <span className="text-sm font-medium">100 recipients</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 font-medium">Total Estimated Cost</span>
                  <span className="text-sm font-bold">$100.00</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
};

ReviewCampaignDetails.displayName = 'ReviewCampaignDetails';

export default ReviewCampaignDetails;
