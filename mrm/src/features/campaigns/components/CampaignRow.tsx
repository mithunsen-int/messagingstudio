import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  BarChart3,
  Brush,
  CheckCircleIcon,
  Code2,
  CopyIcon,
  Edit,
  FolderTreeIcon,
  Hand,
  Info,
  MessageCircle,
  Rocket,
  Trash2Icon,
} from 'lucide-react';
import React, { useEffect } from 'react';

import { FolderDropdown } from '@/components/FolderDropdown';
import LaunchCampaignDialog from '@/components/common/LaunchCampaignDialog';
import CancelCampaignSchedule from '@/components/common/LaunchCampaignDialog/CancelCampaignSchedule';
import TooltipComponent from '@/components/common/TooltipComponent';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/authContext';
import countryList from '@/data/countries.json'; // Assuming you have a JSON file with country codes and names
import { MrsApi } from '@/utils/MrsApi';
import queryClient from '@/utils/queryClient';
import { AxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import {
  QUERY_KEYS,
  useCloneCampaign,
  useCreateFolder,
  useMoveCampaignToFolder,
  useRemoveCampaign,
  useTestRcs,
} from '../hooks/useCampaign';
import { CampaignListItem } from '../types/campaign.types';

interface CampaignRowProps {
  campaignData: CampaignListItem;
  onClick?: () => void;
}

const CampaignRow: React.FC<CampaignRowProps> = ({ campaignData, onClick }) => {
  const [campaign, setCampaign] = React.useState<CampaignListItem>(campaignData);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = React.useState(false);
  const [showErrorDialog, setShowErrorDialog] = React.useState(false);
  const [cloneCampaignName, setCloneCampaignName] = React.useState(campaignData.title + ' [CLONE]');
  const [cloneCampaignDescription, setCloneCampaignDescription] = React.useState(
    campaignData.description ?? '',
  );

  const [activateDeleteButton, setActivateDeleteButton] = React.useState(false);
  const [movingInFolder, setMovingInFolder] = React.useState<string | undefined>(undefined);
  const [cloningInFolder, setCloningInFolder] = React.useState<string | undefined>(undefined);

  const [showCloneDialog, setShowCloneDialog] = React.useState(false);
  const [showFolderMoveDialog, setShowFolderMoveDialog] = React.useState(false);

  const [createFolderNameAndMove, setCreateFolderNameAndMove] = React.useState<string>('');

  const [launchCampaignDialogOpen, setLaunchCampaignDialogOpen] = React.useState(false);
  const [sendAPIErrors, setSendAPIErrors] = React.useState<string[] | undefined>(undefined);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  // const [msisdn, setMsisdn] = React.useState('');
  const [msisdn, setMsisdn] = React.useState<string[]>([]);
  const { mutate: removeCampaign } = useRemoveCampaign();
  const { mutate: cloneCampaign } = useCloneCampaign();
  const { mutate: moveCampaignToFolder } = useMoveCampaignToFolder();
  const { mutate: createFolder } = useCreateFolder();
  // const { mutate: testRcs} = useTestRcs();

  const { mutate: testRcs } = useTestRcs({
    onSuccess: (response) => {
      setDialogOpen(false);
      setShowSuccessDialog(true);
    },
    onError: (error) => {
      // error is of type Error, but may be AxiosError at runtime
      if ((error as any).isAxiosError) {
        const axiosError = error as AxiosError<any>;
        console.error('Error:', axiosError);
        if (axiosError.response?.data?.error) {
          setDialogOpen(false);
          setShowErrorDialog(true);
          if (Array.isArray(axiosError.response.data.error)) {
            setSendAPIErrors(axiosError.response.data.error);
          } else if (typeof axiosError.response.data.error === 'string') {
            setSendAPIErrors([axiosError.response.data.error as string]);
          }
        }
      } else {
        console.error('Error:', error);
        setDialogOpen(false);
        setShowErrorDialog(true);
        setSendAPIErrors([error.message]);
      }
    },
  });

  const { user } = useAuth();

  const navigate = useNavigate();

  useEffect(() => {
    setMsisdn([]);
  }, [dialogOpen]);

  const callMobucksApi = async () => {
    testRcs({ campaignId: campaign._id, msisdns: msisdn as string[] });
  };

  function getCountryByCode(code: string) {
    return countryList.find((country) => country.code === code) || null;
  }

  const handleEditCampaignClick = () => {
    navigate(`/campaign/edit/${campaign._id}`);
  };

  const handleCloneClick = () => {
    const payload = {
      id: campaign._id,
      title: cloneCampaignName,
      description: cloneCampaignDescription,
      folderId: cloningInFolder,
    };
    cloneCampaign(payload, {
      onSuccess: (response) => {
        console.log('Clone campaign success:', response);
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CAMPAIGNS],
        });
        setShowCloneDialog(false);
      },
      onError: (error) => {
        console.error('Clone campaign error:', error);
      },
    });
  };

  const handleMoveFolderClick = () => {
    const payload = {
      id: campaign._id,
      folderId: movingInFolder,
    };
    moveCampaignToFolder(payload, {
      onSuccess: (response) => {
        console.log('Move campaign success:', response);
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CAMPAIGNS],
        });
        setShowFolderMoveDialog(false);
      },
      onError: (error) => {
        console.error('Move campaign error:', error);
      },
    });
  };

  const createFolderAndMoveCampaign = () => {
    const payload = {
      name: createFolderNameAndMove,
    };
    createFolder(payload, {
      onSuccess: (response) => {
        console.log('Create folder success:', response);
        const folderId = response._id;
        const movePayload = {
          id: campaign._id,
          folderId: folderId,
        };
        moveCampaignToFolder(movePayload, {
          onSuccess: (moveResponse) => {
            console.log('Move campaign success:', moveResponse);
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.CAMPAIGNS],
            });
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.FOLDER_LIST],
            });
            setShowFolderMoveDialog(false);
          },
          onError: (error) => {
            console.error('Move campaign error:', error);
          },
        });
      },
      onError: (error) => {
        console.error('Create folder error:', error);
      },
    });
  };

  const handleLaunchCampaign = () => {
    setLaunchCampaignDialogOpen(!launchCampaignDialogOpen);
  };

  const setUpdateCampaignData = (data: Partial<CampaignListItem>) => {
    console.log('Updating campaign data:', data);
    setCampaign((prevCampaign) => ({
      ...prevCampaign,
      ...data,
    }));
  };

  return (
    <>
      <Card className="max-w-4xl w-full bg-[#FAFAFA] rounded-md border border-gray-200 mb-3">
        <CardContent className="p-[17px]">
          <div className="flex gap-[16px] row">
            <div className="top p-0">
              <div className="flex justify-between items-center gap-[16px]">
                {/* Left Section: Title, Description, Brand */}
                <div className="flex flex-col gap-[5px] pl-[16px]">
                  <h2 className="text-sm font-semibold leading-5 text-slate-900 font-['Inter'] m-0 ">
                    {campaign.title}
                  </h2>
                  <p className="text-sm font-normal leading-5 text-slate-900 font-['Inter'] m-0">
                    {campaign.description}
                  </p>
                  <span className="text-xs font-normal leading-4 text-gray-400 font-['Inter'] flex items-center gap-1">
                    <Brush size={16} />{' '}
                    <span>
                      {campaign.design?.name ? (
                        <Link
                          to={`/flowBuilder/${campaign.design?._id}/edit`}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <span className="underline"> {campaign.design.name}</span>
                        </Link>
                      ) : (
                        'N/A'
                      )}
                    </span>
                  </span>
                </div>

                {/* Right Section: Actions */}
                <div className="flex items-center gap-[16px] px-[16px]">
                  <Badge
                    variant="outline"
                    className="text-gray-800 !border-gray-500 flex items-center gap-1 !px-2 py-1"
                  >
                    <div className=" h-[14px] w-[14px]">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                      >
                        <g filter="url(#filter0_d_6279_12501)">
                          <path
                            d="M13.375 7C13.375 9.41625 11.4162 11.375 9 11.375C6.58375 11.375 4.625 9.41625 4.625 7C4.625 4.58375 6.58375 2.625 9 2.625C11.4162 2.625 13.375 4.58375 13.375 7Z"
                            fill="#E5E7EB"
                          />
                          <path
                            d="M11.625 7C11.625 8.44975 10.4497 9.625 9 9.625C7.55025 9.625 6.375 8.44975 6.375 7C6.375 5.55025 7.55025 4.375 9 4.375C10.4497 4.375 11.625 5.55025 11.625 7Z"
                            fill="#9CA3AF"
                          />
                        </g>
                        <defs>
                          <filter
                            id="filter0_d_6279_12501"
                            x="-2"
                            y="-2"
                            width="22"
                            height="22"
                            filterUnits="userSpaceOnUse"
                            color-interpolation-filters="sRGB"
                          >
                            <feFlood flood-opacity="0" result="BackgroundImageFix" />
                            <feColorMatrix
                              in="SourceAlpha"
                              type="matrix"
                              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                              result="hardAlpha"
                            />
                            <feOffset dy="2" />
                            <feGaussianBlur stdDeviation="2" />
                            <feColorMatrix
                              type="matrix"
                              values="0 0 0 0 0.105882 0 0 0 0 0.109804 0 0 0 0 0.113725 0 0 0 0.04 0"
                            />
                            <feBlend
                              mode="normal"
                              in2="BackgroundImageFix"
                              result="effect1_dropShadow_6279_12501"
                            />
                            <feBlend
                              mode="normal"
                              in="SourceGraphic"
                              in2="effect1_dropShadow_6279_12501"
                              result="shape"
                            />
                          </filter>
                        </defs>
                      </svg>
                    </div>
                    <span
                      className="text-gray-500 text-[12px] leading-[20px] font-medium font-ppneue"
                      style={{
                        fontFeatureSettings: "'ss11' on, 'cv09' on, 'liga' off, 'calt' off",
                      }}
                    >
                      {new Date(`${campaign.endDate}T${campaign.endTime}`).getTime() <
                        new Date().getTime() && campaign.status === 'scheduled'
                        ? 'Completed'
                        : campaign.status
                        ? campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)
                        : '-'}
                    </span>
                  </Badge>

                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center h-7 justify-center gap-[6px] px-2 py-[0px] rounded-sm border border-black bg-black text-white hover:bg-gray-800"
                        onClick={() => setDialogOpen(true)}
                        disabled={campaign.design?._id ? false : true}
                      >
                        <span className="text-xs font-medium leading-5 text-white font-['PP Neue Montreal']">
                          Test
                        </span>
                      </Button>
                    </DialogTrigger>

                    <DialogContent className="p-[17px] gap-0 w-[382px]">
                      <div className="text-md font-semibold mb-0">Test Campaign</div>
                      <p className="text-sm font-normal leading-5 text-gray-400 font-['Inter'] my-2">
                        To test an RCS campaign, please make sure that all numbers are added to the
                        RBM console of the Agent ID.
                        <br />
                        <br />
                        Go{' '}
                        <Link
                          target="_blank"
                          className="text-sm font-normal leading-5 text-gray-400 underline font-['Inter']"
                          to={`https://business-communications.cloud.google.com/console/partner-console/rbmx/devices?agentId=${campaign.agent.agent_id}`}
                        >
                          here
                        </Link>{' '}
                        to add more devices before testing.
                      </p>
                      <div className="space-y-2 mt-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="countries">Test Phone Numbers*</Label>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger className="ml-1">
                                <Info className="h-4 w-4 " />
                              </TooltipTrigger>
                              <TooltipContent>
                                <p className="text-xs">
                                  Test Phone Numbers are used to send a test campaign.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <div className="flex space-x-2">
                          <Textarea
                            id="phone-numbers"
                            rows={3}
                            onChange={(e) => {
                              if (e.target.value.includes(',')) {
                                const numbersArray = e.target.value
                                  .split(',')
                                  .map((num) => num.trim())
                                  .filter((num) => num);
                                setMsisdn(numbersArray);
                              } else {
                                const numbersArray = e.target.value
                                  .split('\n')
                                  .map((num) => num.trim())
                                  .filter((num) => num);
                                setMsisdn(numbersArray);
                              }
                            }}
                          />
                        </div>
                      </div>
                      <Button
                        variant="default"
                        className="w-full border-dark border-0 mt-4 p-3"
                        disabled={!msisdn}
                        onClick={() => {
                          callMobucksApi();
                        }}
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send Test Campaign
                      </Button>

                      <Separator className="my-2" />

                      <Button
                        variant="outline"
                        className="w-full border-dark p-3"
                        onClick={() =>
                          window.open(
                            `${MrsApi.baseUrl}/designs/${campaign.design._id}/json`,
                            '_blank',
                            'noreferrer',
                          )
                        }
                      >
                        <Code2 className="h-4 w-4" />
                        View JSON (temporary)
                      </Button>
                    </DialogContent>
                  </Dialog>

                  <div className="flex items-center gap-[16px] px-[10px]">
                    {(campaign.status === 'draft' || campaign.status === 'cancelled') && (
                      <div className="w-5 h-5 relative overflow-hidden">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Trash2Icon className="w-5 h-5 relative overflow-hidden text-gray-400" />
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                            <DialogHeader>
                              <DialogTitle className="text-black text-base font-medium  leading-none mt-1">
                                Delete Campaign
                              </DialogTitle>
                              <DialogDescription className="text-slate-400 text-sm font-normal  leading-tight">
                                Are you sure you want to delete the campaign?
                              </DialogDescription>
                            </DialogHeader>
                            <Separator className="my-2" />
                            <div className="flex items-center space-x-2">
                              <div className=" flex-1 ">
                                <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
                                  Type the name to confirm -{' '}
                                  <span className="font-bold">{campaign.title}</span>
                                </div>
                                <Input
                                  className="border border-slate-300 text-sm font-normal w-full leading-tight"
                                  id="deleteDesign"
                                  placeholder="Type the design name to confirm..."
                                  onChange={(e) => {
                                    if (
                                      e.target.value.replace(/\s/g, '') ===
                                      campaign.title.replace(/\s/g, '')
                                    ) {
                                      setActivateDeleteButton(true);
                                    } else {
                                      setActivateDeleteButton(false);
                                    }
                                  }}
                                />
                              </div>
                            </div>
                            <DialogClose asChild>
                              <Button
                                type="submit"
                                variant={!activateDeleteButton ? 'default' : 'destructive'}
                                size="sm"
                                className={
                                  'text-white text-sm font-medium  leading-normal py-[20px]' +
                                  (!activateDeleteButton ? ' disabled opacity-20 ' : '')
                                }
                                onClick={() => removeCampaign(campaign._id)}
                              >
                                <Trash2Icon /> Delete Campaign
                              </Button>
                            </DialogClose>
                          </DialogContent>
                        </Dialog>
                      </div>
                    )}

                    <div className="w-5 h-5 relative overflow-hidden">
                      <Dialog open={showFolderMoveDialog} onOpenChange={setShowFolderMoveDialog}>
                        <DialogTrigger asChild>
                          <FolderTreeIcon className="w-5 h-5 relative overflow-hidden text-gray-400" />
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                          <DialogHeader>
                            <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none mt-1">
                              Move Campaign
                            </DialogTitle>
                            <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                              Select or create a folder to move a campaign.
                            </DialogDescription>
                          </DialogHeader>
                          <Separator className="my-2" />
                          <div className="flex flex-column items-left ">
                            <div className="pb-1.5 text-slate-900 text-sm font-medium font-['Inter'] leading-tight">
                              Move to folder
                            </div>
                            <div className="">
                              <FolderDropdown
                                callback={setMovingInFolder}
                                currentFolder={movingInFolder}
                                type="campaign"
                              />
                            </div>
                            <div className="pt-1.5">
                              <DialogClose asChild>
                                <Button
                                  type="submit"
                                  variant="default"
                                  size="sm"
                                  onClick={handleMoveFolderClick}
                                  className="text-white text-sm font-medium  leading-normal py-[18px]"
                                >
                                  Move to Folder
                                </Button>
                              </DialogClose>
                            </div>
                          </div>
                          <Separator />
                          <div className="grid grid-flow-row grid-cols-3   items-center">
                            <div className="row-start-1 col-start-1 col-span-2 ">
                              <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
                                Create a new folder
                              </div>
                            </div>
                            <div className="row-start-2 col-start-1 col-span-2 pr-2">
                              <Input
                                className="border border-slate-300 text-sm font-normal leading-tight"
                                id="link"
                                placeholder="Name your folder"
                                onChange={(e) => setCreateFolderNameAndMove(e.target.value)}
                              />
                            </div>
                            <div className="row-start-2  col-start-3  ">
                              <DialogClose asChild>
                                <div>
                                  <Button
                                    type="submit"
                                    variant="default"
                                    size="sm"
                                    onClick={createFolderAndMoveCampaign}
                                    className="text-white text-sm font-medium  leading-normal py-[18px]"
                                  >
                                    Create & Move
                                  </Button>
                                </div>
                              </DialogClose>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="w-5 h-5 relative overflow-hidden">
                      <Dialog open={showCloneDialog} onOpenChange={setShowCloneDialog}>
                        <DialogTrigger asChild>
                          <CopyIcon className="w-5 h-5 relative overflow-hidden text-gray-400" />
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                          <DialogHeader>
                            <DialogTitle className="h-11 flex-col justify-start items-start gap-2 flex mt-1">
                              <div className="text-black text-base font-medium leading-none">
                                Clone Campaign
                              </div>
                              <div className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                                Clone your campaign to duplicate it as a template.
                              </div>
                            </DialogTitle>
                            <Separator className="my-2" />
                          </DialogHeader>

                          <div className="flex items-center space-x-2">
                            <div className=" flex-1 ">
                              <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
                                Name your clone
                              </div>
                              <Input
                                id="cloneDesign"
                                defaultValue={`${campaign.title} [CLONE]`}
                                onChange={(e) => setCloneCampaignName(e.target.value)}
                              />
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <div className="flex-1">
                              <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
                                Describe your clone
                              </div>
                              <Textarea
                                rows={3}
                                className=" text-sm font-normal leading-tight"
                                id="cloneDesign"
                                placeholder="Your description goes here"
                                onChange={(e) => setCloneCampaignDescription(e.target.value)}
                                defaultValue={campaign.description}
                              />
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <div className="grid flex-1 gap-2">
                              <FolderDropdown
                                callback={setCloningInFolder}
                                currentFolder={cloningInFolder}
                                placeHolderText="Select a folder for this clone"
                                type="campaign"
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            {/* <DialogClose asChild> */}
                            <Button
                              type="submit"
                              variant="default"
                              size="sm"
                              className="text-white text-sm font-medium  leading-normal py-[20px]"
                              onClick={handleCloneClick}
                            >
                              <CopyIcon /> Clone Campaign
                            </Button>
                            {/* </DialogClose> */}
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>

                    {campaign.status !== 'cancelled' && (
                      <div className="w-5 h-5 relative overflow-hidden">
                        <Edit
                          className="w-5 h-5 relative overflow-hidden text-gray-400 cursor-pointer"
                          onClick={handleEditCampaignClick}
                        />
                      </div>
                    )}
                  </div>

                  {campaign.status === 'draft' &&
                    (campaign?.design?.name ? (
                      <Button
                        variant="outline"
                        size="icon"
                        className="bg-black text-white hover:bg-gray-800 border-0"
                        onClick={handleLaunchCampaign}
                      >
                        <Rocket className="h-5 w-5" />
                      </Button>
                    ) : (
                      <TooltipComponent
                        text="Please select a design before launching the campaign."
                        trigger={
                          <div>
                            <Button
                              variant="outline"
                              size="icon"
                              className="bg-black text-white hover:bg-gray-800 border-0 "
                              disabled={true}
                            >
                              <Rocket className="h-5 w-5" />
                            </Button>
                          </div>
                        }
                      />
                    ))}
                  {campaign.status === 'scheduled' &&
                    (() => {
                      const scheduledDate = new Date(`${campaign.startDate}T${campaign.startTime}`);
                      const isDisabled = scheduledDate < new Date(Date.now() + 24 * 60 * 60 * 1000);
                      const campaignEnd = new Date(`${campaign.endDate}T${campaign.endTime}`);

                      if (campaignEnd.getTime() < Date.now()) {
                        return (
                          <Button
                            variant="outline"
                            size="icon"
                            className="bg-black text-white hover:bg-gray-800 border-0"
                            onClick={() => {
                              navigate('analytics');
                            }}
                          >
                            <BarChart3 className="h-5 w-5" />
                          </Button>
                        );
                      }

                      if (!isDisabled) {
                        return (
                          <Button
                            variant="outline"
                            size="icon"
                            className="bg-black text-white hover:bg-gray-800 border-0"
                            onClick={handleLaunchCampaign}
                          >
                            <Hand className="h-5 w-5" />
                          </Button>
                        );
                      }

                      return (
                        <TooltipComponent
                          text="Campaigns cannot be altered 24hrs before being sent."
                          trigger={
                            <Button
                              variant="outline"
                              size="icon"
                              className="bg-black text-white hover:bg-gray-800 border-0 opacity-60"
                            >
                              <Hand className="h-5 w-5" />
                            </Button>
                          }
                        />
                      );
                    })()}

                  {campaign.status === 'cancelled' && (
                    <TooltipComponent
                      text="This campaign is cancelled and cannot be launched again."
                      trigger={
                        <div>
                          <Button
                            variant="outline"
                            size="icon"
                            className="bg-black text-white hover:bg-gray-800 border-0 "
                            disabled={true}
                          >
                            <Hand className="h-5 w-5" />
                          </Button>
                        </div>
                      }
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="bottom p-0">
              <div className="flex items-center col  justify-between gap-0 !px-[16px] pt-[8px] border-t-[1px] border-gray-200">
                <div className="flex flex-col w-50 ">
                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      Agent ID
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      {campaign.agent?.agent_id || '-'}
                    </span>
                  </div>

                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      Countries
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      {campaign.countries?.map((code) => getCountryByCode(code)?.name).join(', ') ||
                        '-'}
                    </span>
                  </div>
                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      Max Reach
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      -
                    </span>
                  </div>
                </div>
                <div className="flex flex-col w-50">
                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      Start
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      {campaign.startDate ? `${campaign.startDate}` : '-'}
                      {campaign.startTime
                        ? ` at ${new Date(`1970-01-01T${campaign.startTime}`).toLocaleTimeString(
                            [],
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: true,
                            },
                          )}`
                        : ''}
                    </span>
                  </div>
                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      End
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      {campaign.endDate && campaign.endTime ? `${campaign.endDate}` : '-'}

                      {campaign.endTime
                        ? ` at ${new Date(`1970-01-01T${campaign.endTime}`).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })}`
                        : '-'}
                    </span>
                  </div>
                  <div className="flex justify-start gap-[16px]">
                    <span className="text-xs font-medium leading-5 text-black opacity-50 font-['Inter'] py-[8px]">
                      Max Budget ($)
                    </span>

                    <span className="text-xs font-normal leading-5 text-slate-900 opacity-50 font-['Inter'] pl-[12px] py-[8px]">
                      {campaign.maxBudget ? `${campaign.maxBudget}` : '-'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        {/* Success Dialog Start*/}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="p-[17px] gap-0 ">
            <div className="text-lg font-semibold mb-0">
              Test Sent! <Badge className="rounded-full">No Errors</Badge>
            </div>
            <p className="text-sm font-normal leading-5 text-gray-400 font-['Inter'] my-0 pt-2">
              The campaign has been sent as a test to the provided number(s).
            </p>

            <Separator className="my-3" />

            <Button
              variant="default"
              className="w-full border-dark text-md "
              onClick={() => setShowSuccessDialog(false)}
            >
              <CheckCircleIcon className="h-4 w-4" />
              Go to the Dashboard
            </Button>
          </DialogContent>
        </Dialog>
        {/* Success Dialog End*/}

        {/* Error Dialog Start*/}
        <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
          <DialogContent className="p-[17px] gap-0 ">
            <div className="text-lg font-semibold mb-0">
              Test Sent! <Badge className="rounded-full">Errors</Badge>
            </div>
            <p className="text-sm font-normal leading-5 text-gray-400 font-['Inter'] my-0 pt-2">
              {/* The campaign has been sent to all, but: +43762498127123, +38723612784 –– please */}
              The campaign has been sent to all, but some numbers encountered issues. Please contact{' '}
              <Link
                to={'mailto:messagingstudio@out-there-media.com'}
                className="text-gray-400 hover:text-gray-500 hover:no-underline"
              >
                messagingstudio@out-there-media.com
              </Link>
            </p>

            <div className="flex p-[10px] justify-start flex-col items-start gap-[2px] self-stretch rounded-[5px] bg-gray-100 mt-2">
              <p className="text-sm font-bold leading-5 text-neutral-500 text-left my-2">
                Log/Reason:
              </p>
              {sendAPIErrors &&
                sendAPIErrors.map((error, index) => (
                  <div className="flex flex-row justify-between w-full">
                    <p className="text-sm font-normal leading-5 text-neutral-500 word-break-all my-1">
                      {error}
                    </p>
                    <CopyIcon
                      className=" text-gray-400 cursor-pointer mt-1"
                      onClick={() => {
                        navigator.clipboard.writeText(error);
                      }}
                    />
                  </div>
                ))}
            </div>

            <Separator className="my-3" />

            <Button
              variant="default"
              className="w-full border-dark text-md "
              onClick={() => setShowErrorDialog(false)}
            >
              <CheckCircleIcon className="h-4 w-4" />
              Go to the Dashboard
            </Button>
          </DialogContent>
        </Dialog>
        {/* Error Dialog End*/}
      </Card>
      {campaignData.status === 'draft' &&
        (campaign.status === 'draft' || campaign.status === 'scheduled') && (
          <LaunchCampaignDialog
            open={launchCampaignDialogOpen}
            campaign={campaign}
            onClose={() => setLaunchCampaignDialogOpen(false)}
            setUpdateCampaignData={setUpdateCampaignData}
          />
        )}
      {campaign.status === 'scheduled' && (
        <CancelCampaignSchedule
          open={launchCampaignDialogOpen}
          onClose={() => setLaunchCampaignDialogOpen(false)}
          setUpdateCampaignData={setUpdateCampaignData}
          campaign={campaign}
        />
      )}
    </>
  );
};

export default CampaignRow;
