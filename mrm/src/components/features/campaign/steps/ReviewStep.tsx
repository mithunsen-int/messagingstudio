import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Campaign } from '@/utils/campaignTypes';
import { format } from 'date-fns';
import { Check, CheckCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface ReviewStepProps {
  campaign: Partial<Campaign>;
  onBack: () => void;
  updateCampaign: (data: Partial<Campaign>) => void;
  onClose?: () => void;
}

const ReviewStep: React.FC<ReviewStepProps> = ({ campaign, onBack, updateCampaign, onClose }) => {
  const navigate = useNavigate();
  // Track expanded accordion items
  const [openItems, setOpenItems] = useState<string[]>([]);

  // Handle completing the campaign setup
  const handleComplete = () => {
    // In a real implementation, this would submit the campaign data to the backend
    console.log('Submitting campaign:', campaign);
    // updateCampaign({ status: 'scheduled' })

    // Navigate to the campaigns dashboard or other appropriate page
    // if (onClose) {
    //   onClose();
    // } else {
    navigate('/create-campaign/campaign-complete'); // Navigate to home or campaigns list
    // }
  };

  // Toggle accordion item
  const toggleAccordion = (value: string) => {
    if (openItems.includes(value)) {
      setOpenItems(openItems.filter((item) => item !== value));
    } else {
      setOpenItems([...openItems, value]);
    }
  };

  // Format date for display
  const formatDate = (date?: Date) => {
    if (!date) return 'Not set';
    return format(date, 'MMM d, yyyy');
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
                  <span className="text-sm font-medium">{campaign.rbmAgent?.id || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">RBM Agent Name</span>
                  <span className="text-sm font-medium">
                    {campaign.rbmAgent?.name || 'Not set'}
                  </span>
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
                [<Check className="h-5 w-5" />]<span className="font-medium">Campaign Setup</span>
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
                <span className="font-medium">Audience Targeting</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Audience Type</span>
                  <span className="text-sm font-medium">
                    {campaign.audience?.type === 'upload' ? 'Uploaded Numbers' : 'Previous List'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Recipients Count</span>
                  <span className="text-sm font-medium">
                    {campaign.audience?.numbers?.length || 0} numbers
                  </span>
                </div>
                {campaign.audience?.previousListId && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Previous List</span>
                    <span className="text-sm font-medium">{campaign.audience.previousListId}</span>
                  </div>
                )}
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
                [<Check className="h-5 w-5" />]<span className="font-medium">Release Schedule</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Start Date</span>
                  <span className="text-sm font-medium">
                    {formatDate(campaign.schedule?.startDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">End Date</span>
                  <span className="text-sm font-medium">
                    {formatDate(campaign.schedule?.endDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Time Window</span>
                  <span className="text-sm font-medium">
                    {formatTime(campaign.schedule?.startTime)} -{' '}
                    {formatTime(campaign.schedule?.endTime)}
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
                [<Check className="h-5 w-5" />]<span className="font-medium">Campaign Content</span>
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
                [<Check className="h-5 w-5" />]<span className="font-medium">Campaign Pricing</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 py-3 bg-gray-50">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Max Budget</span>
                  <span className="text-sm font-medium">
                    ${campaign.pricing?.budget?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Cost Per Message</span>
                  <span className="text-sm font-medium">
                    ${campaign.pricing?.costPerMessage?.toFixed(3) || '0.000'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Estimated Reach</span>
                  <span className="text-sm font-medium">
                    {campaign.pricing?.estimatedReach?.toLocaleString() || '0'} recipients
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 font-medium">Total Estimated Cost</span>
                  <span className="text-sm font-bold">
                    ${campaign.pricing?.totalCost?.toFixed(2) || '0.00'}
                  </span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Action Button */}
      <Button
        onClick={handleComplete}
        className="w-full bg-black text-white hover:bg-gray-800 h-12"
      >
        <CheckCircle className="h-5 w-5 text-white mr-2" /> Complete Campaign Setup
      </Button>

      {/* Back Button */}
      <div className="flex justify-center">
        <Button variant="link" onClick={onBack} className="text-gray-600">
          ← Back
        </Button>
      </div>
    </div>
  );
};

export default ReviewStep;
