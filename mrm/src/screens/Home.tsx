import React, { useEffect, useRef, useState } from 'react';

import { DesignRow } from '@/components/DesignRow';
import { Button as Btn, Button } from '@/components/ui/button';
import { MrsApi } from '@/utils/MrsApi';
import { Design, Folder } from '@/utils/types';
import { Helmet } from 'react-helmet';
import { redirect, useLocation, useNavigate } from 'react-router-dom';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Image as ImageIcon, PlusSquare } from 'lucide-react';

import CustomLine from '@/components/CustomLine.tsx';
import SpinLoader from '@/components/SpinLoader.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx';
import { Separator } from '@/components/ui/separator.tsx';
import { Textarea } from '@/components/ui/textarea';
import axios from 'axios';

import StatsCard from '@/components/analytics/StatsCard';
import Heading1 from '@/components/common/Heading1';
import { CreateFolderDialog } from '@/components/CreateFolderDialog';
import HomeDesignBlank from '@/components/features/design/home/HomeDesignBlank';
import { FolderList } from '@/components/features/FolderList';
import { NewFolderDivider } from '@/components/NewFolderDivider';
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/authContext';
import CampaignBlank from '@/features/campaigns/components/CampaignBlank';
import CampaignRow from '@/features/campaigns/components/CampaignRow';
import { useCampaigns, useGetFolders } from '@/features/campaigns/hooks/useCampaign';
import { useCampaignStore } from '@/features/campaigns/store/campaignStore';
import { CampaignListItem } from '@/features/campaigns/types/campaign.types';
import { CampaignService } from '@/services/campaignService';
import { BillingApi } from '@/utils/billingApi';
import { PlanUsageType } from './Billing/Billing.type';
import './Home.scss';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [searchResults, setSearchResults] = useState<Design[]>([]);
  const [value, setValue] = useState('Designs');
  const navigate = useNavigate();
  const { state } = useLocation();
  const [isLoadingFolders, setIsLoadingFolders] = useState(true);
  const [isCreateFolderDialogOpen, setIsCreateFolderDialogOpen] = useState(false);
  const [currentFolder, setCurrentFolder] = useState<string | undefined>(undefined);
  const [deletingFolder, setDeletingFolder] = useState<Folder | undefined>(undefined);

  const [newDesignName, setNewDesignName] = useState('');
  const [newDesignDescription, setNewDesignDescription] = useState('');
  const [botProfilePicture, setBotProfilePicture] = React.useState('');

  const [movingDesign, setMovingDesign] = useState<Design | undefined>(undefined);

  const [deletingDesign, setDeletingDesign] = useState<Design | undefined>(undefined);

  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useAuth();
  const [searchDesignItem, setSearchDesignItem] = useState('');
  const [filteredDesigns, setFilteredDesigns] = useState(designs);
  const [searchFolderItem, setSearchFolderItem] = useState('');
  const [collabsed, setCollabsed] = useState('0');

  const [newFolderName, setNewFolderName] = useState('');
  const { data: campaignsData } = useCampaigns();
  const setCampaigns = useCampaignStore((state) => state.setCampaigns);
  const campaigns = useCampaignStore((state) => state.campaigns);
  const { data: folderList } = useGetFolders();

  const [planUsage, setPlanUsage] = useState<PlanUsageType | undefined>(undefined);
  const [isCreateDesignModalOpen, setIsCreateDesignModalOpen] = useState(false);

  useEffect(() => {
    if (state?.openCreateDesignModal) {
      setIsCreateDesignModalOpen(true);

      // clean up the state to avoid triggering again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [state]);

  const getPlanUsage = async () => {
    const response = await BillingApi.getUserPlanUsage();
    setPlanUsage(response);
  };

  useEffect(() => {
    if (campaignsData) {
      setCampaigns(campaignsData); // Send fetched data to Zustand
    }
  }, [campaignsData, setCampaigns]);

  const handleDesignInputChange = (e) => {
    const searchTerm = e.target.value;
    setSearchDesignItem(searchTerm);

    const filteredDesigns = designs.filter((design) =>
      design.name.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    setFilteredDesigns(filteredDesigns);
  };

  const loadDesigns = async (filterByFolderId?: string, force_undef: boolean = false) => {
    setIsLoading(true);
    if (!filterByFolderId && !force_undef) {
      filterByFolderId = currentFolder;
    }
    const ndesigns = (await MrsApi.getDesigns()) as Design[];
    //order by created_at
    ndesigns.sort((a, b) => {
      if (a.created_at > b.created_at) {
        return -1;
      }
      if (a.created_at < b.created_at) {
        return 1;
      }
      return 0;
    });
    const filteredDesigns = ndesigns.filter((design) => !design.folder);
    setDesigns(ndesigns);
    setFilteredDesigns(filteredDesigns);
    setIsLoading(false);
  };

  const handleCreateFolder = async (folderName: string) => {
    await MrsApi.newFolder(folderName, currentFolder);
    setIsCreateFolderDialogOpen(false);
  };

  const deleteFolder = async (folderId?: string) => {
    if (!folderId) {
      console.warn('No folder id');
      return;
    }
    await MrsApi.deleteFolder(folderId);
    setDeletingFolder(undefined);
  };

  const changeFolderName = async (folderId: string, folderName: string) => {
    if (!folderId) {
      console.warn('No folder id');
      return;
    }
    await MrsApi.updateFolder(folderId, folderName);
  };

  const addNewDesign = async () => {
    await MrsApi.createDesign(
      newDesignName,
      newDesignDescription,
      botProfilePicture,
      currentFolder,
    );
    setBotProfilePicture('');
    loadDesigns();
    getPlanUsage();
  };

  const editDesign = async (design: Design) => {
    await MrsApi.updateDesign(
      design._id,
      design.name,
      undefined,
      design.bot_profile_picture,
      design.bot_description,
    );
    setBotProfilePicture('');
    loadDesigns();
    getPlanUsage();
  };

  const moveDesignToFolder = async (designId?: string, folderId?: string) => {
    if (!designId) {
      console.warn('No design id');
      return;
    }
    if (!folderId) {
      folderId = 'root';
    }
    await MrsApi.updateDesign(
      designId,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      folderId,
    );
    loadDesigns();
    setMovingDesign(undefined);
    getPlanUsage();
  };

  const activeDesignTab = () => {
    setValue('Designs');
  };
  const activeFolderTab = () => {
    setValue('Folders');
  };
  const activeCampaignTab = () => {
    setValue('Campaigns');
  };

  const location = useLocation();

  useEffect(() => {
    const { state } = location as { state?: any };
    if (state && state.activeTab) {
      setValue(state.activeTab);
    }
  }, [location]);

  const deleteDesign = async (designId?: string) => {
    if (!designId) {
      console.warn('No design id');
      return;
    }
    await MrsApi.deleteDesign(designId);
    loadDesigns();
    setDeletingDesign(undefined);
    window.location.reload();
  };

  const getUser = () => {
    MrsApi.getMrsApiUser().then((user) => {
      updateUser({
        email: user.username,
        first_name: user.firstName,
        last_name: '',
        ...user,
      });
    });
  };

  const cloneDesign = async (
    designId?: string,
    cloningDesignName?: string,
    cloningDesignDescription?: string,
    cloningInFolder?: string,
  ) => {
    if (!designId) {
      console.warn('No design id');
      return;
    }
    /* await MrsApi.cloneDesign(
      designId,
      cloningDesignName ? cloningDesignName : '',
      cloningDesignDescription ? cloningDesignDescription : '',
      cloningInFolder,
    ); */
    const campaignService = CampaignService.getInstance();
    await campaignService.copyDesignForNewCampaign(designId, {
      name: cloningDesignName,
      bot_description: cloningDesignDescription,
      folder: cloningInFolder,
    });
    loadDesigns();
    getPlanUsage();
  };

  async function uploadImageDisplay() {
    try {
      if (fileUploadRef && fileUploadRef.current && fileUploadRef.current.files) {
        setLoading(true);
        const uploadedFile = fileUploadRef.current.files[0];
        const formData = new FormData();
        formData.append('file', uploadedFile);
        try {
          const client = axios.create({
            baseURL: MrsApi.baseUrl,
            headers: {
              'Content-Type': 'multipart/form-data',
              Accept: 'application/json, text/plain, */*',
            },
            withCredentials: true, // Enable sending cookies
          });
          const response = await client.post('/upload', formData);
          console.log('response!!', response);
          setBotProfilePicture(response.data.url);
        } catch (error) {
          console.error('Error uploading file:', error);
          // setError('Error uploading file. Please try again.');
        } finally {
          // setUploading(false);
          setLoading(false);
        }
      }
    } catch (error) {
      console.log(error);
      //setLogoUrl(DefaultImage);
    }
  }

  const fileUploadRef = useRef<HTMLInputElement>(null);

  function handleImageUpload(e) {
    e.preventDefault();
    fileUploadRef.current!.click();
  }

  useEffect(() => {
    loadDesigns();
    getUser();
    getPlanUsage();
  }, []);

  const handleAccordion = (value: string) => {
    setCollabsed(value.replace('item-', ''));
  };

  const statData = [
    {
      label: 'Total Sent',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Total Spent',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Delivered',
      value: '0',
      percentChange: null,
    },
    {
      label: 'Conversion',
      value: '0',
      percentChange: null,
    },
  ];

  const removeCampaign = async (campaignId: string) => {
    try {
      await MrsApi.client.delete(`/campaigns/${campaignId}`);
      // setCampaigns((prev) => prev.filter((c: any) => c._id !== campaignId));
    } catch (error) {
      console.error('Error deleting campaign:', error);
    }
  };

  const normalizeLimit = (value: number | null): number => {
    return value === null ? Infinity : value;
  };

  const canCreateDesign = () => {
    if (!planUsage) return false;
    return planUsage.used.designs < normalizeLimit(planUsage.limits.maxDesigns);
  };

  const canCreateCampaign = () => {
    if (!planUsage) return false;
    return planUsage.used.campaigns < normalizeLimit(planUsage.limits.maxCampaigns);
  };

  const showDisabledCreateButton = (type: 'design' | 'campaign') => {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div>
              <Button
                type="submit"
                variant="default"
                className="text-white text-sm font-medium leading-normal flex items-center gap-2 px-3"
                disabled={type === 'design' ? !canCreateDesign() : !canCreateCampaign()}
              >
                <PlusSquare className="text-white bold" />
                Create
              </Button>
            </div>
          </TooltipTrigger>
          <TooltipContent side="right" className="w-[300px] py-0 bg-[#626262]">
            {type === 'campaign' ? (
              <p>
                Free plan can create 1X campaigns maximum - please upgrade via{' '}
                <a href="/billing" className="text-white underline">
                  billing
                </a>
              </p>
            ) : (
              <p>
                Free plan can create 3X designs maximum - please upgrade via{' '}
                <a href="/billing" className="text-white underline">
                  billing
                </a>
              </p>
            )}

            <TooltipArrow className="TooltipArrow" />
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  const createDesignDialog = (
    <DialogContent className="sm:max-w-[425px] gap-3 p-3">
      <DialogHeader>
        <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
          Create Design
        </DialogTitle>
        <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
          Create a new RCS bot design.
        </DialogDescription>
      </DialogHeader>
      <DialogClose asChild>
        <div className="flex justify-end">
          <span className="sr-only">Close</span>
        </div>
      </DialogClose>
      <CustomLine />
      <div className="flex items-center space-x-2">
        <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight">
          <div className="pb-3"> Upload an Icon</div>
          <form id="uploadImageForm" encType="multipart/form-data">
            <button
              type="submit"
              onClick={handleImageUpload}
              className="flex-center bottom-1 left-full h-9 w-9 rounded-full"
            >
              <Avatar className="w-[50px] h-[50px] bg-slate-200 rounded-full">
                <AvatarImage src={botProfilePicture} className="" />
                <AvatarFallback>
                  <ImageIcon />
                </AvatarFallback>
              </Avatar>
            </button>
            <input
              type="file"
              id="file"
              accept="image/png, image/jpeg, image/svg+xml"
              ref={fileUploadRef}
              onChange={uploadImageDisplay}
              hidden
            />
          </form>
          <SpinLoader isLoading={loading} />
          {/*<FileUploader onUpload={fileUploadedHandler} />*/}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <div className="flex-1">
          <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
            Name your design
          </div>
          <Input
            className="border border-slate-300 text-sm font-normal w-full leading-tight"
            id="link"
            placeholder="Name here..."
            onChange={(e) => setNewDesignName(e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="flex-1">
          <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
            Describe your design
          </div>
          <Textarea
            rows={3}
            className="text-sm font-normal leading-tight"
            id="link"
            placeholder="Description here..."
            onChange={(e) => setNewDesignDescription(e.target.value)}
          />
        </div>
      </div>
      <DialogClose asChild>
        <div className="">
          <Btn
            type="submit"
            variant="default"
            size="sm"
            className={
              'text-white text-sm font-medium leading-normal py-[20px] flex items-center gap-2' +
              (!newDesignName ? ' disabled opacity-20 ' : '')
            }
            onClick={addNewDesign}
          >
            <PlusSquare /> Create
          </Btn>
        </div>
      </DialogClose>
    </DialogContent>
  );

  return (
    <>
      <Helmet>
        <title>MessagingStudio – RCS Bot Builder</title>
      </Helmet>
      <div className="flex flex-col w-full h-full">
        <Heading1 type="home" />
        {/* Analytics Stats Start */}
        <div className="grid grid-cols-4 gap-[20px] mb-[20px]">
          {statData.map((stat, index) => (
            <StatsCard
              key={index}
              label={stat.label}
              value={stat.value}
              percentChange={stat.percentChange}
            />
          ))}
        </div>
        {/* Analytics Stats End */}
        <Tabs defaultValue={value} value={value} id="DashBoardTabs">
          <div className="flex items-center gap-[10px]">
            <div className="flex-shrink-0">
              <TabsList className="p-[3px] h-10 rounded-[6px] border border-[#D1D5DB] bg-white">
                <TabsTrigger
                  value="Designs"
                  onClick={activeDesignTab}
                  className="data-[state=active]:bg-[#F3F4F6] data-[state=active]:rounded-[4px] h-8"
                >
                  Designs
                </TabsTrigger>
                {/* <TabsTrigger value="Folders" onClick={activeFolderTab}>Folders</TabsTrigger> */}
                <TabsTrigger
                  value="Campaigns"
                  onClick={activeCampaignTab}
                  className="data-[state=active]:bg-[#F3F4F6] data-[state=active]:rounded-[4px] h-8"
                >
                  Campaigns
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex flex-grow">
              <div className="relative w-full h-10 pl-3 py-2 bg-white rounded-md border border-gray-300 justify-start items-center inline-flex">
                <input
                  type="text"
                  id="searchDesign"
                  placeholder="Search..."
                  className="w-full outline-0 appearance-none text-base font-normal leading-normal"
                  value={searchDesignItem}
                  onChange={handleDesignInputChange}
                />
              </div>
            </div>

            <div className="flex-shrink-0">
              {value && value == 'Designs' && (
                <div>
                  {!canCreateDesign() ? (
                    showDisabledCreateButton('design')
                  ) : (
                    <Button
                      type="submit"
                      variant="default"
                      onClick={() =>
                        navigate('/design/view-templates', {
                          state: {
                            shouldOpenCreateDesignModal: true,
                          },
                        })
                      }
                      className="text-white text-sm font-medium leading-normal flex items-center gap-2 px-3"
                      disabled={!canCreateDesign()}
                    >
                      <PlusSquare className="text-white bold" />
                      Create
                    </Button>
                  )}

                  <Dialog open={isCreateDesignModalOpen} onOpenChange={setIsCreateDesignModalOpen}>
                    {createDesignDialog}
                  </Dialog>
                </div>
              )}
              {value && value == 'Designs_OLD' && (
                <Dialog onOpenChange={() => setBotProfilePicture('')}>
                  <DialogTrigger asChild>
                    {!canCreateDesign() ? (
                      showDisabledCreateButton('design')
                    ) : (
                      <Button
                        type="submit"
                        variant="default"
                        className="text-white text-sm font-medium leading-normal flex items-center gap-2 px-3"
                        disabled={!canCreateDesign()}
                      >
                        <PlusSquare className="text-white bold" />
                        Create
                      </Button>
                    )}
                  </DialogTrigger>
                  {createDesignDialog}
                </Dialog>
              )}
              {value &&
                value == 'Campaigns' &&
                (!canCreateCampaign() ? (
                  showDisabledCreateButton('campaign')
                ) : (
                  <Button
                    type="submit"
                    variant="default"
                    size="sm"
                    className="h-10 text-white text-sm font-medium leading-normal flex items-center gap-2"
                    onClick={() => navigate('/campaign/create')}
                    disabled={!canCreateCampaign()}
                  >
                    <PlusSquare className="text-white bold" />
                    Create
                  </Button>
                ))}
            </div>
          </div>

          <Separator className="my-[20px]" />

          <TabsContent value="Designs" key={1}>
            {designs.length <= 0 && <HomeDesignBlank />}
            {filteredDesigns.map((design) => (
              <DesignRow
                edit_callback={(design: Design) => editDesign(design)}
                move_callback={(design: Design) => moveDesignToFolder(design._id, design.folder)}
                delete_callback={deleteDesign}
                clone_callback={(design: Design) =>
                  cloneDesign(design._id, design.name, design.bot_description, design.folder)
                }
                key={design._id}
                design={design}
              />
            ))}
            <NewFolderDivider onClick={() => setIsCreateFolderDialogOpen(true)} />
            <FolderList
              folders={folderList || []}
              items={designs}
              collapsed={collabsed}
              onAccordion={handleAccordion}
              onEdit={editDesign}
              onMove={moveDesignToFolder}
              onDelete={deleteDesign}
              onClone={(design: Design) =>
                cloneDesign(design._id, design.name, design.bot_description, design.folder)
              }
              onChangeFolderName={changeFolderName}
              sectionType="design"
            />
          </TabsContent>
          <TabsContent value="Campaigns" key={2}>
            {campaigns?.length <= 0 && <CampaignBlank />}
            {campaigns &&
              campaigns
                .filter((campaign) => campaign.folderId === null)
                .map((campaign: CampaignListItem) => (
                  <CampaignRow
                    key={campaign._id}
                    campaignData={campaign}
                    onClick={() => navigate(`/create-campaign/${campaign._id}`)}
                  />
                ))}
            <NewFolderDivider onClick={() => setIsCreateFolderDialogOpen(true)} />
            <FolderList
              folders={folderList || []}
              items={campaigns}
              collapsed={collabsed}
              onAccordion={handleAccordion}
              onEdit={(campaign) => navigate(`/create-campaign/${campaign._id}`)}
              onMove={() => {}}
              onDelete={deleteFolder}
              onChangeFolderName={changeFolderName}
              sectionType="campaign"
            />
          </TabsContent>
        </Tabs>

        <CreateFolderDialog
          isOpen={isCreateFolderDialogOpen}
          onOpenChange={setIsCreateFolderDialogOpen}
          onSubmit={handleCreateFolder}
        />
      </div>
    </>
  );
}

export async function loader({ params }: { params: any }) {
  const loggedIn = MrsApi.isAuth();
  if (!loggedIn) {
    console.log('User is not logged in');
    return redirect('/login');
  }
  const profile = await MrsApi.getUser();
  //console.log(profile)
  return profile;
}
