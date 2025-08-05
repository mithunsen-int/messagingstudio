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
import React from 'react';

interface CancelCampaignScheduleProps {
  campaign: CampaignListItem;
  open: boolean;
  onClose: () => void;
  setUpdateCampaignData: (data: Partial<CampaignListItem>) => void;
}

const CancelCampaignSchedule: React.FC<CancelCampaignScheduleProps> = ({
  campaign,
  open,
  onClose,
  setUpdateCampaignData,
}) => {
  const handleCancelCampaign = () => {
    CampaignService.getInstance()
      .cancelCampaign(campaign._id)
      .then((result) => {
        if (result.success) {
          setUpdateCampaignData({ status: result.campaignStatus as Partial<Campaign>['status'] });
          console.log('Campaign cancelled successfully:', result.message);
        } else {
          console.error('Failed to launch campaign:', result.message);
        }
      });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[500px] gap-[16px]">
        <DialogHeader>
          <DialogTitle>
            <span className="text-base font-medium leading-4 text-black font-['Inter']">
              Cancel Campaign Schedule!
            </span>
            <Badge className="ml-[8px] rounded-full border border-transparent bg-primary">
              <span className="text-xs font-semibold leading-4 text-white font-['Inter']">
                RCS Campaign
              </span>
            </Badge>
          </DialogTitle>
          <DialogDescription className="">
            <span className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
              Your campaign will be <strong>unscheduled</strong> and dropped into a draft state.
              Should you want to delete the campaign, action it from the trashcan on the campaign
              card on the campaign dashboard overview.
            </span>
          </DialogDescription>
        </DialogHeader>
        <Separator className="m-0" />

        <div className="flex justify-center items-center gap-2 py-2 self-stretch flex-col">
          <Button
            className="w-full px-[16px] rounded-[6px] bg-red-500 hover:bg-red-600"
            variant="outline"
            onClick={handleCancelCampaign}
          >
            <span className="text-sm font-medium leading-6 text-white font-['Inter']">
              Cancel Campaign Schedule
            </span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

CancelCampaignSchedule.displayName = 'CancelCampaignSchedule';

export default CancelCampaignSchedule;
