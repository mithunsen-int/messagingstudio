import StepNavigation from '@/components/features/campaign/StepNavigation';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { BillingApi } from '@/utils/billingApi';
import { Info } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAudienceStatsById, useUpdateCampaign } from '../hooks/useCampaign';
import { useCampaignStore } from '../store/campaignStore';

interface CampaignPricingStepProps {
  onNext: () => void;
  onBack: () => void;
}

const CampaignPricingStep: React.FC<CampaignPricingStepProps> = ({ onNext, onBack }) => {
  const campaign = useCampaignStore((state) => state.campaign);
  const setStepData = useCampaignStore((state) => state.setStepData);

  const { data: audienceStats } = useAudienceStatsById(campaign.audience?._id || '');
  const { mutate: updateCampaign } = useUpdateCampaign(campaign._id || '');

  // State for input values
  const [maxBudget, setMaxBudget] = useState<number>(campaign.maxBudget || 0);
  const [termsAccepted, setTermsAccepted] = useState<boolean>(campaign.termsAccepted || false);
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
  const estimatedTotalCost = maxBudget || 0;

  const getWalletBalance = () => {
    BillingApi.getWalletBalance()
      .then((response) => {
        setWalletBalance(response.balance);
      })
      .catch((error) => {
        console.error('Error fetching wallet balance:', error);
      });
  };

  // Handle navigation to next step
  const handleNext = () => {
    setStepData({
      maxBudget,
      termsAccepted,
    });
    updateCampaign({
      maxBudget,
      termsAccepted,
    });
    onNext();
  };

  const handleBack = () => {
    setStepData({
      maxBudget,
      termsAccepted,
    });
    onBack();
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
          <div className="text-sm px-3">{audienceStats?.rbmEnabledNumbers || 0} numbers</div>
        </div>

        {/* Budget Input */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-sm font-medium">Max Budget*</div>
          <div className="text-sm">
            <Input
              id="max-budget"
              type="number"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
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
                  <p className="text-xs">Available Account Balance</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <div className="flex gap-2">
            <Input
              id="account-balance"
              value={`$${walletBalance.toFixed(2)}`}
              readOnly
              className="flex-1 bg-gray-50"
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
        onBack={handleBack}
        onNext={handleNext}
        isNextDisabled={!termsAccepted}
        nextLabel="Review ✓"
      />
    </div>
  );
};

export default CampaignPricingStep;
