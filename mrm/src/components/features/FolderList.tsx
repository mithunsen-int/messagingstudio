import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button as Btn } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import CampaignRow from '@/features/campaigns/components/CampaignRow';
import {
  QUERY_KEYS,
  useDeleteFolder,
  useUpdateFolderById,
} from '@/features/campaigns/hooks/useCampaign';
import queryClient from '@/utils/queryClient';
import { MoreHorizontalIcon, Trash2Icon } from 'lucide-react';
import React from 'react';
import { DesignRow } from '../DesignRow';

// Accepts folders, items (designs/campaigns), and callbacks as props
export function FolderList({
  folders,
  items,
  collapsed,
  onAccordion,
  onEdit,
  onMove,
  onDelete,
  onClone,
  sectionType = 'design',
}: {
  folders: any[];
  items: any[];
  collapsed: string;
  onAccordion: (val: string) => void;
  onEdit: (item: any) => void;
  onMove: (designId: string, folderId?: string) => void;
  onDelete: (id: string) => void;
  onClone?: (item: any) => void;
  onChangeFolderName: (folderId: string, name: string) => void;
  sectionType?: 'design' | 'campaign';
}) {
  const [newFolderName, setNewFolderName] = React.useState('');

  const { mutate: updateFolder } = useUpdateFolderById();
  const { mutate: onDeleteFolder } = useDeleteFolder();

  const onChangeFolderName = (folderId: string, name: string) => {
    updateFolder(
      { id: folderId, name },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.FOLDER_LIST],
          });
        },
      },
    );
  };

  const handleDeleteFolder = (folderId: string) => {
    onDeleteFolder(
      { id: folderId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.FOLDER_LIST],
          });
          queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.CAMPAIGNS],
          });
        },
      },
    );
  };

  return (
    <>
      {folders.map((folder, index) => (
        <Accordion type="single" collapsible key={index} onValueChange={onAccordion}>
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger className="AccordionTrigger p-0 pb-2">
              {collapsed.toString() === index.toString() ? (
                <img src="/folder-open.svg" />
              ) : (
                <img src="/folder-closed.svg" />
              )}
              <span className="text-slate-900 text-base font-medium justify-start text-left w-full pl-2">
                {folder.name}
              </span>
              <Dialog>
                <DialogTrigger asChild>
                  <MoreHorizontalIcon className="mr-2 end-0 " />
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                  <DialogHeader>
                    <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                      Edit Folder
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                      Make edits to this folder or get rid of it. Don’t worry about your{' '}
                      {sectionType === 'design' ? 'designs' : 'campaigns'} in it. These will
                      continue to exist.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-flow-row grid-cols-[316px_68px]   items-center">
                    <div className="row-start-1 col-start-1 w-[311px]">
                      <Input
                        className=" border border-slate-300 text-sm font-normal leading-tight"
                        id="link"
                        placeholder="Name your folder"
                        defaultValue={folder.name}
                        onChange={(e) => setNewFolderName(e.target.value)}
                      />
                    </div>
                    <div className="row-start-1  col-start-2 content-end">
                      <DialogClose asChild>
                        <div className="content-end pl-1">
                          <Btn
                            type="submit"
                            variant="default"
                            size="sm"
                            onClick={() => onChangeFolderName(folder._id, newFolderName)}
                            className=" w-[65px] text-white text-sm font-medium  leading-normal py-[18px]"
                          >
                            Save
                          </Btn>
                        </div>
                      </DialogClose>
                    </div>
                    <div className="row-start-2  col-span-2  pt-3">
                      <Separator />
                    </div>
                    <div className="row-start-3  col-span-2  pt-3">
                      <div>
                        <DialogClose asChild>
                          <Btn
                            type="submit"
                            variant="destructive"
                            size="sm"
                            className={'text-white text-sm font-medium  leading-normal py-[20px]'}
                            onClick={() => handleDeleteFolder(folder._id)}
                          >
                            <Trash2Icon /> Delete Folder
                          </Btn>
                        </DialogClose>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </AccordionTrigger>
            <AccordionContent>
              {items
                .filter((x) =>
                  sectionType === 'design' ? x.folder === folder._id : x.folderId === folder._id,
                )
                .map((item) =>
                  sectionType === 'design' ? (
                    <DesignRow
                      edit_callback={onEdit}
                      move_callback={(design) => onMove(design._id, design.folder)}
                      delete_callback={onDelete}
                      clone_callback={onClone}
                      key={item._id}
                      design={item}
                    />
                  ) : (
                    <CampaignRow key={item._id} campaignData={item} onClick={() => onEdit(item)} />
                  ),
                )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
    </>
  );
}
