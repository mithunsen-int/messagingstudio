import { AlertDialog, AlertDialogAction, AlertDialogContent } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Separator } from '../ui/separator';

type DialogBoxProps = {
  open: boolean;
  header: string;
  content: string;
  btnText: string;
  onOpenChange: (open: boolean) => void;
  onConfirm?: () => void;
};

export default function DialogBox({
  open,
  header,
  content,
  btnText,
  onOpenChange,
  onConfirm,
}: DialogBoxProps) {
  const [isButtonDisabled, setIsButtonDisabled] = useState(() => true);
  const [confirmationText, setConfirmationText] = useState('');

  const checkValidation = () => {
    if (confirmationText === 'delete my account') {
      setIsButtonDisabled(false);
    } else {
      setIsButtonDisabled(true);
    }
  };

  useEffect(() => {
    checkValidation();
  }, [confirmationText]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white rounded-[6px] shadow-none p-[17px] gap-2">
        <div className="text-base font-medium leading-4 text-black">{header}</div>
        <div className="text-sm font-normal leading-5 text-slate-400">{content}</div>

        <Separator className="my-2" />

        <div className="mb-[8px]">
          <Label className="text-sm font-medium">Confirm by typing: "delete my account" *</Label>
          <Input
            name="confirmation"
            type="text"
            value={confirmationText}
            onChange={(e) => setConfirmationText(e.target.value)}
            placeholder="delete my ..."
          />
        </div>

        <AlertDialogAction
          onClick={() => {
            onConfirm?.();
            setConfirmationText('');
            onOpenChange(false);
          }}
          className="w-full font-medium bg-red-500 hover:bg-red-600 text-white transition-all disabled:cursor-not-allowed"
          disabled={isButtonDisabled}
        >
          <Trash2 className="h-[16px] w-[16px]" />
          {btnText}
        </AlertDialogAction>
        <div className="absolute top-2 right-2 cursor-pointer" onClick={() => onOpenChange(false)}>
          <X className="h-5 w-5" />
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
