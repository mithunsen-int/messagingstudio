import { Button as Btn } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { QUERY_KEYS, useCreateFolder } from '@/features/campaigns/hooks/useCampaign';
import queryClient from '@/utils/queryClient';
import React, { useState } from 'react';

interface CreateFolderDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (folderName: string) => void;
}

export const CreateFolderDialog: React.FC<CreateFolderDialogProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
}) => {
  const [folderName, setFolderName] = useState('');
  const { mutate: createFolder } = useCreateFolder();

  const handleSubmit = () => {
    if (folderName.trim()) {
      createFolder(
        { name: folderName.trim() },
        {
          onSuccess: (data) => {
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.FOLDER_LIST],
            });
          },
        },
      );
      setFolderName(''); // Reset input after submission
      onOpenChange(false); // Close dialog
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] gap-3 p-3">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none m-0 mb-2">
                Create a New Folder
              </DialogTitle>
              <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight m-0">
                Create a new folder to group your designs/campaign.
              </DialogDescription>
            </div>
            <div>
              <DialogClose asChild></DialogClose>
            </div>
          </div>
        </DialogHeader>
        <Separator />
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <div className="flex-2">
            <Input
              className="border border-slate-300 text-sm font-normal leading-tight"
              id="link"
              placeholder="Name your folder"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit();
                }
              }}
            />
          </div>
          <div className="flex-1 text-center">
            <Btn
              type="submit"
              variant="default"
              size="sm"
              onClick={handleSubmit}
              className="text-white text-sm font-medium leading-normal py-[18px]"
              disabled={!folderName.trim()}
            >
              Create Folder
            </Btn>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
