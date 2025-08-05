import StepNavigation from '@/components/features/campaign/StepNavigation';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { BillingApi } from '@/utils/billingApi';
import { Campaign } from '@/utils/campaignTypes';
import { Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface CampaignPricingStepProps {
  campaign: Partial<Campaign>;
  updateCampaign: (data: Partial<Campaign>) => void;
  onNext: () => void;
  onBack: () => void;
}

const CampaignPricingStep: React.FC<CampaignPricingStepProps> = ({
  campaign,
  updateCampaign,
  onNext,
  onBack,
}) => {
  // Get audience count from campaign
  const audienceCount = campaign.audience?.numbers?.length || 4000;

  // State for input values
  const [maxBudget, setMaxBudget] = useState<string>(campaign.pricing?.budget?.toString() || '');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);
  const [walletBalance, setWalletBalance] = useState<number>(0);

  // Pricing configuration - would come from API in real implementation
  const [pricing, setPricing] = useState({
    singlePrice: 0.05,
    basicPrice: 0.1,
    conversationalPrice: 0.15,
    accountBalance: 502.11,
  });

  const navigator = useNavigate();

  useEffect(() => {
    // Fetch wallet balance on component mount
    getWalletBalance();
  }, []);

  // Calculate estimated total cost
  const estimatedTotalCost = parseFloat(maxBudget) || 0;

  const getWalletBalance = () => {
    BillingApi.getWalletBalance()
      .then((response) => {
        setWalletBalance(response.balance);
      })
      .catch((error) => {
        console.error('Error fetching wallet balance:', error);
      });
  };

  // Update pricing when budget changes
  useEffect(() => {
    updateCampaign({
      pricing: {
        ...campaign.pricing,
        budget: parseFloat(maxBudget) || 0,
        totalCost: estimatedTotalCost,
        costPerMessage: pricing.singlePrice,
        estimatedReach: audienceCount,
      },
    });
  }, [maxBudget, audienceCount]);

  // Handle navigation to next step
  const handleNext = () => {
    onNext();
  };

  // Format currency
  const formatCurrency = (value: number): string => {
    return `$${value.toFixed(3)}`;
  };

  // Handle TopUp action
  const handleTopUp = () => {
    // In a real implementation, this would navigate to a payment screen
    navigator('/billing');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-5">
        {/* Pricing Information */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-sm font-medium">Single Price</div>
          <div className="text-sm px-3">{formatCurrency(pricing.singlePrice)}</div>

          <div className="text-sm font-medium">Basic Price</div>
          <div className="text-sm px-3">{formatCurrency(pricing.basicPrice)}</div>

          <div className="text-sm font-medium">Est. Conversational Price</div>
          <div className="text-sm px-3">{formatCurrency(pricing.conversationalPrice)}</div>
        </div>

        {/* Recipient Information */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-sm font-medium">Max RBM Recipients</div>
          <div className="text-sm px-3">{audienceCount} numbers</div>
        </div>

        {/* Budget Input */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-sm font-medium">Max Budget*</div>
          <div className="text-sm">
            <Input
              id="max-budget"
              type="text"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              placeholder="Enter maximum budget"
              className="w-full "
            />
          </div>
        </div>

        {/* Cost Estimation */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-sm font-medium">Estimated Total Cost</div>
          <div className="text-sm font-bold  px-3">${estimatedTotalCost}</div>
        </div>

        <Separator />

        {/* Account Balance */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="account-balance" className="text-sm font-medium">
              Available Account Balance
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger className="ml-1">
                  <Info className="h-4 w-4 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs ">Available Account Balance</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="flex gap-2">
            <Input
              id="account-balance"
              value={`$${walletBalance.toFixed(2)}`}
              readOnly
              className="flex-1 bg-gray-50 h-10"
            />
            <Button onClick={handleTopUp} className="bg-black text-white hover:bg-gray-800">
              TopUp
            </Button>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="flex items-start space-x-2 pt-2">
          <Checkbox
            id="terms"
            checked={termsAccepted}
            onCheckedChange={(checked) => setTermsAccepted(checked === true)}
          />
          <Label htmlFor="terms" className="text-sm font-normal leading-normal">
            I've read & accept the{' '}
            <Link to="/terms" className="underline text-foreground">
              terms
            </Link>{' '}
            & associated{' '}
            <Link to="/rate-card" className="underline text-foreground">
              rate card
            </Link>
            .
          </Label>
        </div>
      </div>

      {/* Navigation Buttons */}
      <StepNavigation
        onBack={onBack}
        onNext={handleNext}
        isNextDisabled={!termsAccepted}
        nextLabel="Review ✓"
      />
    </div>
  );
};

export default CampaignPricingStep;
