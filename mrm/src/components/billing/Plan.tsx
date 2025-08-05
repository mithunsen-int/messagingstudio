import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx';
import { Separator } from '../ui/separator';
import { CircleCheckBig } from 'lucide-react';
import { PlanProps } from '@/screens/Billing/Billing.type';
import { format } from 'date-fns';

const Plan: React.FC<PlanProps> = ({
  selectedPlan,
  onInvite,
  onChangeBilling,
  onCancel,
  onManage,
  onUpgrade,
}) => {
  const [openBillingCycleModal, setOpenBillingCycleModal] = useState(false);
  const [openCancelModal, setOpenCancelModal] = useState(false);

  const freePlan = {
    name: 'Free Plan',
    image: '/freePlan.jpg',
    features: '3x Designs, 1x Campaigns, Bring your agents',
    seats: '1/1 Seats',
    billingType: 'Monthly',
    cost: 'Free',
    status: 'Active',
    end: '',
  };

  const formatPrice = (price: number, currency: string) => {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    });

    return formatter.format(price);
  };

  const formatDate = (timestamp: number) => {
    return format(new Date(timestamp * 1000), 'dd.MM.yyyy');
  };

  let currentPlan = freePlan;
  console.log('selectedPlan', selectedPlan);
  if (selectedPlan && Object.values(selectedPlan).length > 0) {
    let billingType = selectedPlan.plan?.interval || '';

    if (billingType && selectedPlan.plan.interval_count === 4) {
      billingType = 'quarter';
    }

    currentPlan = {
      name: selectedPlan.plan?.nickname || '',
      image: selectedPlan.plan?.imageUrl || '/freePlan.jpg',
      features: selectedPlan.plan?.features || '',
      seats: selectedPlan.plan?.seats || '',
      billingType: `${billingType.charAt(0).toUpperCase() + billingType.slice(1)}ly`,
      cost:
        selectedPlan.plan?.amount && selectedPlan.plan?.currency
          ? formatPrice(selectedPlan.plan?.amount, selectedPlan.plan?.currency)
          : '',
      status: selectedPlan.status || '',
      end: selectedPlan?.end ? formatDate(selectedPlan.end) : '',
    };
  }

  const handleUpgrade = async () => {
    try {
      onUpgrade?.();
    } catch (error) {
      console.error(error);
    }
  };

  const getSubscriptionStatus = () => {
    if (!currentPlan.end) {
      return '';
    }
    if (currentPlan.status === 'Active') {
      return `Renews: ${currentPlan.end}`;
    } else if (currentPlan.status === 'Cancelled') {
      return `Cancels: ${currentPlan.end}`;
    } else {
      return '';
    }
  };

  return (
    <div className="flex-1 rounded-lg border p-4 flex flex-col">
      <div className="flex flex-row gap-4 ">
        <div>
          <div className="relative">
            <img
              className="w-[188px] h-[210px] rounded-lg object-cover"
              src={currentPlan.image}
              alt={currentPlan.name}
            />
            <div className="z-10 absolute inset-x-0 bottom-0">
              <div className="m-auto w-3/4">
                {currentPlan.end && (
                  <div className=" bg-black/25 text-white text-xs my-2 px-2 py-1 rounded-full shadow self-start w-fit ">
                    {getSubscriptionStatus()}
                  </div>
                )}
                <div className="mt-2 text-md font-medium text-white">{currentPlan.name}</div>
                <ul className="mb-3 list-disc text-sm font-medium text-white mt-1 ">
                  {currentPlan.features.split(',').map((feature, idx) => (
                    <li className="text-sm" key={`${feature}-${idx}`}>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          {currentPlan.cost !== 'Free' && (
            <Button className="w-full mt-2.5" variant="outline" onClick={onManage}>
              Manage
            </Button>
          )}
        </div>
        <div className="flex flex-col justify-between flex-1">
          <div className="w-full max-w-sm mx-auto space-y-6 bg-white">
            {/* Seats Row */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm font-semibold">{currentPlan.seats}</div>
                <div className="text-sm text-slate-500">Usage</div>
              </div>
              <Button
                className="text-sm text-slate-500 underline px-0 h-auto py-0"
                variant="link"
                onClick={onInvite}
                disabled
              >
                Invite
              </Button>
            </div>
            {/* Billing Row */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm font-semibold">{currentPlan.billingType}</div>
                <div className="text-sm text-slate-500">Billing</div>
              </div>
              <Button
                className="text-sm text-slate-500 underline px-0 h-auto py-0"
                variant="link"
                onClick={onChangeBilling}
                disabled={currentPlan.cost === 'Free'}
              >
                Change
              </Button>
            </div>
            {/* Cost Row */}
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm font-semibold">
                  {currentPlan.cost}/{currentPlan.billingType.toLocaleLowerCase().slice(0, 1)}
                </div>
                <div className="text-sm text-slate-500">Cost</div>
              </div>
              <Button
                className="text-sm text-slate-500 underline px-0 h-auto py-0"
                variant="link"
                onClick={() => setOpenCancelModal(true)}
                disabled={currentPlan.cost === 'Free'}
              >
                Cancel
              </Button>
            </div>
          </div>
          {currentPlan.cost !== 'Free' && (
            <Button
              className="w-full mt-2.5"
              onClick={() => (window.location.href = 'mailto:sales@messagingstudio.com')}
            >
              Contact Sales
            </Button>
          )}
        </div>
      </div>
      {currentPlan.cost === 'Free' && (
        <Button className="w-full mt-2.5" onClick={handleUpgrade}>
          Upgrade Now
        </Button>
      )}

      {openBillingCycleModal && (
        <Dialog open={openBillingCycleModal} onOpenChange={setOpenBillingCycleModal}>
          <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3">
            <DialogHeader>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                Change Billing Cycle to Yearly?
              </DialogTitle>
              <div className="text-sm text-slate-500 mt-0">
                Please confirm you'd like to change the billing cycle.
              </div>
            </DialogHeader>
            <Separator className="my-0 py-0" />
            <DialogFooter>
              <Button
                className="w-full"
                onClick={() => {
                  setOpenBillingCycleModal(false);
                }}
              >
                <CircleCheckBig />
                Confirm changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {openCancelModal && (
        <Dialog open={openCancelModal} onOpenChange={setOpenCancelModal}>
          <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3">
            <DialogHeader>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                Are you sure you want to cancel?
              </DialogTitle>
              <div className="text-sm text-slate-500 mt-0">
                Please confirm you’d like to cancel your plan. You will loose access to all the
                designs and campaigns outside of your plan limits. Please proceed with caution.
              </div>
            </DialogHeader>
            <Separator className="my-0 py-0" />
            <DialogFooter>
              <Button
                className="w-full bg-red-500 text-white hover:bg-red-600"
                onClick={() => {
                  setOpenCancelModal(false);
                  onCancel?.();
                }}
              >
                Cancel {currentPlan.name}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Plan;
