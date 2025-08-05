import React, { useState } from 'react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx';
import { Separator } from '../ui/separator';
import { CheckCircle, CreditCard, DollarSign } from 'lucide-react';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { WalletInfoProps, CardInfoProps } from '@/screens/Billing/Billing.type';
import { useNavigate } from 'react-router-dom';

const WalletInfo: React.FC<WalletInfoProps> = ({
  balance,
  cardInfo: cardDetail,
  onChange,
  onCardAdded,
  onTopUp,
}) => {
  const [openTopUpModal, setOpenTopUpModal] = useState(false);
  const [openTopUpDoneModal, setOpenTopUpDoneModal] = useState(false);
  const [openAddCardModal, setOpenAddCardModal] = useState(false);
  const [cardInfo, setCardInfo] = useState<CardInfoProps>(cardDetail);
  const [amountToTopUp, setAmountToTopUp] = useState<number>(0);

  const navigate = useNavigate();

  const isValidCardInfo = Object.values(cardInfo).every((value) => value !== '');

  return (
    <div className="w-[260px] rounded-lg border p-4 flex justify-between flex-col gap-4 ">
      {/* Wallet Balance */}
      <div>
        <div className="text-sm font-semibold">${balance || 0}</div>
        <div className="text-sm font-medium">Wallet</div>
        <p className="text-gray-500 text-sm mt-2">
          To run campaigns, you will need to top-up your wallet.
        </p>
      </div>

      {/* Card Info with Change Link */}
      {isValidCardInfo && (
        <div className="flex items-end justify-between">
          <div>
            <div className="font-semibold text-sm">**** **** **** {cardInfo.number.slice(-4)}</div>
            <div className="text-sm text-slate-500">Card</div>
          </div>
          <Button
            className="text-sm text-slate-500 underline px-0"
            variant="link"
            onClick={onChange}
          >
            Change
          </Button>
        </div>
      )}

      {/* TopUp Button */}
      <Button
        className="w-full"
        variant="outline"
        onClick={() => {
          /* if (isValidCardInfo) {
            setOpenTopUpModal(true);
          } else {
            setOpenAddCardModal(true);
          } */
          navigate('/wallet');
        }}
      >
        {/* {isValidCardInfo ? 'TopUp' : 'Add a Card'} */}
        Add money to your wallet
      </Button>

      {openTopUpModal && (
        <Dialog open={openTopUpModal} onOpenChange={setOpenTopUpModal}>
          <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3">
            <DialogHeader>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                Top Up Your Wallet
              </DialogTitle>
              <div className="text-sm text-slate-500 mt-0">
                Add money to your wallet to run campaigns.
              </div>
            </DialogHeader>
            <Separator className="my-0 py-0" />
            <div>
              <div className="space-y-1">
                <Label htmlFor="amount" className="text-sm">
                  Type $ amount*
                </Label>
                <Input
                  className="shadow-none"
                  type="text"
                  id="amount"
                  value={amountToTopUp}
                  onChange={(e) => setAmountToTopUp(Number(e.target.value))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                className="w-full"
                onClick={() => {
                  onTopUp?.(amountToTopUp);
                  setOpenTopUpModal(false);
                  setOpenTopUpDoneModal(true);
                }}
              >
                <DollarSign /> TopUp Wallet
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {openTopUpDoneModal && (
        <Dialog open={openTopUpDoneModal} onOpenChange={setOpenTopUpDoneModal}>
          <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3">
            <DialogHeader>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                Successfully Topped Up
              </DialogTitle>
              <div className="text-sm text-slate-500 mt-0">
                We just added $0 to your wallet so you can start running campaigns on
                MessagingStudio.
              </div>
            </DialogHeader>
            <Separator className="my-0 py-0" />
            <DialogFooter>
              <Button
                className="w-full"
                onClick={() => {
                  setOpenTopUpDoneModal(false);
                  onChange?.();
                }}
              >
                <CheckCircle /> Go to Billing
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {openAddCardModal && (
        <Dialog open={openAddCardModal} onOpenChange={setOpenAddCardModal}>
          <DialogContent className="shadow-none sm:max-w-[425px] gap-3 p-3">
            <DialogHeader>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                Add a Card to Your Wallet
              </DialogTitle>
              <div className="text-sm text-slate-500 mt-0">
                Add a card to your wallet to start running campaigns.
              </div>
            </DialogHeader>
            <Separator className="my-0 py-0" />
            <div>
              <div>
                <Label htmlFor="nameOnCard" className="text-sm">
                  Name on Card*
                </Label>
                <Input
                  className="shadow-none"
                  type="text"
                  id="nameOnCard"
                  value={cardInfo.name}
                  onChange={(e) => setCardInfo({ ...cardInfo, name: e.target.value })}
                />
              </div>
              <div className="mt-2.5">
                <Label htmlFor="cardNumber" className="text-sm">
                  Card Number*
                </Label>
                <Input
                  className="shadow-none"
                  type="text"
                  id="cardNumber"
                  value={cardInfo.number}
                  onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })}
                />
              </div>
              <div className="flex flex-row gap-2">
                <div className="mt-2.5">
                  <Label htmlFor="expiry" className="text-sm">
                    Expiry*
                  </Label>
                  <Input
                    className="shadow-none"
                    type="text"
                    id="expiry"
                    value={cardInfo.expiry}
                    onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                  />
                </div>
                <div className="mt-2.5">
                  <Label htmlFor="cvc" className="text-sm">
                    CVC*
                  </Label>
                  <Input
                    className="shadow-none"
                    type="text"
                    id="cvc"
                    value={cardInfo.cvc}
                    onChange={(e) => setCardInfo({ ...cardInfo, cvc: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                className="w-full"
                onClick={() => {
                  setOpenAddCardModal(false);
                  onCardAdded?.(cardInfo);
                }}
              >
                <CreditCard /> Add Card to Wallet
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default WalletInfo;
