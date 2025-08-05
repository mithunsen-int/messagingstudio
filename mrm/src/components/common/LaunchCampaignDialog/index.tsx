import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { CampaignListItem } from '@/features/campaigns/types/campaign.types';
import { CampaignService } from '@/services/campaignService';
import { Campaign } from '@/types/response';
import { Rocket } from 'lucide-react';
import React, { useEffect } from 'react';
import ReviewCampaignDetails from './ReviewCampaignDetails';

interface LaunchCampaignDialogProps {
  open: boolean;
  campaign: CampaignListItem;
  onClose: () => void;
  setUpdateCampaignData: (data: Partial<Campaign>) => void;
}

const LaunchCampaignDialog: React.FC<LaunchCampaignDialogProps> = ({
  open,
  onClose,
  campaign,
  setUpdateCampaignData,
}) => {
  const [launchingState, setLaunchingState] = React.useState<'review' | 'submitted'>('review');
  const [status, setStatus] = React.useState('');

  useEffect(() => {
    setLaunchingState('review');
  }, [open]);

  const onLaunch = () => {
    CampaignService.getInstance()
      .launchCampaign(campaign._id)
      .then((result) => {
        if (result.success) {
          setLaunchingState('submitted');
          setStatus(result.campaignStatus);
          console.log('Campaign launched successfully:', result.message);
        } else {
          console.error('Failed to launch campaign:', result.message);
        }
      });
  };

  const visitRBMConsole = () => {
    window.open(
      `https://business-communications.cloud.google.com/console/partner-console/rbmx/overview?agentId=${campaign.agent?.agent_id}`,
      '_blank',
    );
    onClose();
    setUpdateCampaignData({ status: status as Partial<Campaign>['status'] });
  };

  const handleClose = () => {
    onClose();
    setUpdateCampaignData({ status: status as Partial<Campaign>['status'] });
  };

  return (
    <>
      {launchingState === 'review' && (
        <Dialog open={open} onOpenChange={onClose} key={'review-dialog'}>
          <DialogContent className="w-[500px] gap-[16px]">
            <DialogHeader>
              <DialogTitle className="flex flex-row justify-between items-start gap-2">
                <div>
                  <span className="text-base font-medium leading-4 text-black font-['Inter']">
                    Review Campaign Details
                  </span>
                  <Badge
                    className="ml-[8px] rounded-full border border-transparent bg-primary"
                    variant="default"
                  >
                    <span className="text-xs font-semibold leading-4 text-white font-['Inter']">
                      RCS Campaign
                    </span>
                  </Badge>
                </div>

                {/* <DialogClose className="">
                  <X className="h-6 w-6 text-[#9CA3AF]" />
                </DialogClose> */}
              </DialogTitle>
              <DialogDescription className="">
                Check your budget, pricing, and recipient limits to optimize campaign performance
                and lock in payment details on final time.
              </DialogDescription>
            </DialogHeader>
            <Separator className="m-0" />
            <ReviewCampaignDetails campaign={campaign} onLunch={onLaunch} />
            <Separator className="m-0" />
            <Button className="w-full px-[16px] h-[40px]" variant="default" onClick={onLaunch}>
              <Rocket className="h-4 w-4" />
              <span className="text-sm font-medium leading-6 text-white font-['Inter']">
                Launch & Schedule Campaign
              </span>
            </Button>
          </DialogContent>
        </Dialog>
      )}
      {launchingState === 'submitted' && (
        <Dialog open={open} onOpenChange={handleClose}>
          <DialogContent className="w-[500px] gap-[16px]">
            <DialogHeader>
              <DialogTitle>
                <span className="text-base font-medium leading-4 text-black font-['Inter']">
                  Scheduled!
                </span>
                <Badge
                  className="ml-[8px] rounded-full border border-transparent bg-primary"
                  variant="default"
                >
                  <span className="text-xs font-semibold leading-4 text-white font-['Inter']">
                    RCS Campaign
                  </span>
                </Badge>
              </DialogTitle>
              <DialogDescription className="">
                <span className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
                  Your campaign is scheduled for the defined parameters dates. Should you want to
                  cancel the campaign, please do so 24hrs before, otherwise it will go out to the
                  provided list.
                </span>
                <br />
                <br />
                <span className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
                  Any changes made to connected design will not be taken into account for this
                  campaign.
                </span>
              </DialogDescription>
            </DialogHeader>
            <Separator className="m-0" />

            <div className="flex justify-center items-center gap-2 py-2 self-stretch flex-col">
              <Button
                className="w-full px-[16px] h-[40px]"
                variant="outline"
                onClick={visitRBMConsole}
              >
                <span className="text-sm font-medium leading-6 font-['Inter']">
                  Visit RBM Console
                </span>
              </Button>
              <Button className="w-full px-[16px] h-[40px]" variant="default" onClick={handleClose}>
                <span className="text-sm font-medium leading-6 text-white font-['Inter']">
                  Go to Dashboard
                </span>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default LaunchCampaignDialog;
