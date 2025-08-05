import { AlertDialog, AlertDialogAction, AlertDialogContent } from '@/components/ui/alert-dialog';
import { CheckCircle, X } from 'lucide-react';
import { Separator } from '../ui/separator';

type ModalAlertProps = {
  open: boolean;
  header: string;
  content: string;
  btnText: string;
  onOpenChange: (open: boolean) => void;
  onConfirm?: () => void;
};

export default function ModalAlert({
  open,
  header,
  content,
  btnText,
  onOpenChange,
  onConfirm,
}: ModalAlertProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-white rounded-[6px] shadow-none p-[17px] gap-2">
        <div className="text-sm font-medium leading-5 text-slate-900 font-['Inter']">{header}</div>
        <div className="text-sm font-normal leading-5 text-neutral-400 font-['Inter']">
          {content}
        </div>
        <Separator className="my-2" />

        <AlertDialogAction
          onClick={() => {
            onConfirm?.();
            onOpenChange(false);
          }}
          className="w-full font-medium bg-black hover:opacity-50 hover:text-white transition-all"
        >
          <CheckCircle className="h-[16px] w-[16px]" />
          {btnText}
        </AlertDialogAction>
        <div className="absolute top-2 right-2 cursor-pointer" onClick={() => onOpenChange(false)}>
          <X className="h-5 w-5" />
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
