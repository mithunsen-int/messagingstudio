import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button.tsx';
import { MrsApi } from '@/utils/MrsApi';
import { Design, Flow, User, VideoExport } from '@/utils/types';
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import './StudioHeader.scss';

import { DesignSettingsMetadata } from '@/components/DesignSettingsMetadata';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.tsx';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Menubar, MenubarMenu, MenubarTrigger } from '@/components/ui/menubar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTestRcs } from '@/features/campaigns/hooks/useCampaign';
import { TestRcsParams } from '@/features/campaigns/types/campaign.types';
import Preview from '@/screens/Preview';
import { AxiosError } from 'axios';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  CheckCircleIcon,
  Code2Icon,
  CopyIcon,
  Edit3Icon,
  FileIcon,
  HomeIcon,
  MessageCircleIcon,
  VideoIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
interface StudioHeaderProps {
  design: Design;
  edit_callback: (design: Design) => void;
  user: User | null;
  flows: Flow[];
}

export const StudioHeader = (props: StudioHeaderProps) => {
  const { id } = useParams();
  const [showPrintModal, setShowPrintModal] = React.useState(false);
  const [showVideoModal, setShowVideoModal] = React.useState(false);
  const [showCloneModal, setShowCloneModal] = React.useState(false);
  const [showExportModal, setShowExportModal] = React.useState(false);
  const [playing, setPlaying] = useState<boolean>(false);
  const [videoExports, setVideoExports] = React.useState<VideoExport[]>([]);
  const [videoExportButtonLoading, setVideoExportButtonLoading] = React.useState(false);
  const [cloning, setCloning] = React.useState(false);
  const [clickToSeeClone, setClickToSeeClone] = React.useState('');
  const [cloningDesignName, setCloningDesignName] = React.useState('');
  const [msisdn, setMsisdn] = React.useState('');
  const [agentId, setAgentId] = React.useState('mobucks-rich-messaging-by-outtheremedia');
  const [cloningFolderId, setCloningFolderId] = React.useState<string | undefined>(undefined);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [sendAPIErrors, setSendAPIErrors] = React.useState<string[] | undefined>(undefined);
  const [open, setOpen] = useState(false);
  //   const { mutate: testRcs, error: rcsTestError } = useTestRcs();
  const {
    mutate: testRcs,
    error: rcsTestError,
    data: rcsTestData,
  } = useTestRcs({
    onSuccess: (data) => {
      setLaunchDialogOpen(false);
      setShowSuccessDialog(true);
      setSendAPIErrors(undefined);
    },
    onError: (error) => {
      // error is of type Error, but may be AxiosError at runtime
      if ((error as any).isAxiosError) {
        const axiosError = error as AxiosError<any>;
        console.error('Error:', axiosError);
        if (axiosError.response?.data?.error) {
          setLaunchDialogOpen(false);
          setShowErrorDialog(true);
          if (Array.isArray(axiosError.response.data.error)) {
            setSendAPIErrors(axiosError.response.data.error);
          } else if (typeof axiosError.response.data.error === 'string') {
            setSendAPIErrors([
              (axiosError.response.data.error as string) || (rcsTestError as Error)?.message,
            ]);
          }
        }
      } else {
        console.error('Error:', error);
        setLaunchDialogOpen(false);
        setShowErrorDialog(true);
        setSendAPIErrors([error.message]);
      }
    },
  });
  const togglePrintModal = () => {
    setShowPrintModal(!showPrintModal);
  };
  const [shareLink, setShareLink] = React.useState('');
  const [botProfilePicture, setBotProfilePicture] = React.useState(
    props.design?.bot_profile_picture,
  );
  const [activeTab, setActiveTab] = useState('Design');
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [launchDialogOpen, setLaunchDialogOpen] = useState(false);
  const [designName, setDesignName] = React.useState(props.design?.name);
  const [showSuccessDialog, setShowSuccessDialog] = React.useState(false);
  const [showErrorDialog, setShowErrorDialog] = React.useState(false);
  useEffect(() => {
    if (props.design) {
      setBotProfilePicture(props.design.bot_profile_picture);
      setDesignName(props.design.name);
    }
  }, [props.design]);

  const togglePlay = () => {
    setPlaying(!playing);
  };
  const triggerPrint = () => {
    setOpen(false);
    setTimeout(function () {
      window.print();
    }, 400);
  };
  const toggleVideoModal = () => {
    if (showVideoModal == false) {
      retrieveExports();
    }
    setShowVideoModal(!showVideoModal);
  };
  const toggleCloneModal = () => {
    setCloningDesignName(props.design?.name + ' copy' || '');
    if (showCloneModal == true) {
      setClickToSeeClone('');
    }
    setShowCloneModal(!showCloneModal);
  };

  const toggleJsonExportModal = () => {
    setShowExportModal(!showExportModal);
  };

  const retrieveExports = async () => {
    if (props.design) {
      const exports = (await MrsApi.getDesignExports(props.design._id)) as any as VideoExport[];
      setVideoExports(exports);
    }
  };
  const triggerVideoExport = async () => {
    // setOpen(false);
    if (props.design != null) {
      setVideoExportButtonLoading(true);
      await MrsApi.requestVideoExport(props.design._id);
      setTimeout(function () {
        retrieveExports();
        setVideoExportButtonLoading(false);
      }, 200);
    }
  };

  const cloneDesign = async () => {
    setCloning(true);
    console.log(cloningFolderId);
    const newDesign = (await MrsApi.cloneDesign(
      props.design!._id,
      cloningDesignName,
      cloningFolderId,
    )) as any as Design;
    if (newDesign && newDesign._id) {
      setClickToSeeClone(`/studio/${newDesign._id}/edit`);
      console.log(`/studio/${newDesign._id}/edit`);
    }
    setCloning(false);
  };

  const callMobucksApi = async () => {
    //console.log(props.design?.bot_name, props.user?.clientId, props.design?._id);
    const array = msisdn.split(',').map((item) => item.trim());
    const variable = {
      designId: id,
      agentId: agentId,
      msisdns: array,
    } as TestRcsParams;
    testRcs(variable);

    // try {
    //   const resp = await MobucksApi.addRcsAssetToMobucks(
    //     props.design?.bot_name,
    //     props.user?.clientId,
    //     props.design?._id,
    //   );
    //   setError(' ');
    //   //setShowExportModal(!showExportModal);
    //   // Check if resp is an AxiosResponse by checking for 'data' property
    //   if (
    //     msisdn &&
    //     resp &&
    //     typeof resp === 'object' &&
    //     'data' in resp &&
    //     resp?.data?.code === 100
    //   ) {
    //     const assetId = resp.data?.message.split('MobucksID: ')[1];
    //     const msisdnList = msisdn.split(',');

    //     msisdnList.forEach((msn) => {
    //       MobucksApi.sendRcsTestMessage(41966, msn.trim(), parseInt(assetId), agentId).then(
    //         (response) => {
    //           // if (response.status > 300) {
    //           //   error = true;
    //           //   errors.push({
    //           // };
    //         },
    //       );
    //     });
    //   }
    //   setLaunchDialogOpen(false);
    //   setShowSuccessDialog(true);
    // } catch (error) {
    //   console.error('Error calling Mobucks API:', error);
    //   setError(error['json']?.message);
    //   setLaunchDialogOpen(false);
    //   setShowErrorDialog(true);
    // }
  };

  // Add an autorefresh. if the video export panel is open, trigger retrieveExports every 3 seconds
  const intervalId = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Set up the interval if showVideoModal is true
    if (showVideoModal) {
      intervalId.current = setInterval(() => {
        retrieveExports();
      }, 3000);
    } else {
      // Clear the interval if showVideoModal is false
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
    }

    // Clear the interval when the component is unmounted or when showVideoModal changes
    return () => {
      if (intervalId.current) {
        clearInterval(intervalId.current);
      }
    };
  }, [showVideoModal]);

  const refresh = () => {
    window.frames['preview'].location.reload();
    const closeButtonColor = Array.from(document.getElementsByClassName('preview'));
    closeButtonColor.map((element) => {
      element.classList.remove('black');
    });
  };

  const copyShareLink = () => {
    if (props.design) {
      const shareLink = `${window.location.protocol}//${window.location.host}/s/${props.design._id}/`;
      setShareLink(shareLink);
      navigator.clipboard.writeText(shareLink);
    }
  };

  const handlePreviewDialogOpenChange = (open) => {
    if (!open && previewDialogOpen) {
      setActiveTab('Design');
    }
    setPreviewDialogOpen(open);
  };

  const handleExportDialogOpenChange = (open) => {
    if (!open && exportDialogOpen) {
      setActiveTab('Design');
    }
    setExportDialogOpen(open);
  };

  const handleShareDialogOpenChange = (open) => {
    if (!open && shareDialogOpen) {
      setActiveTab('Design');
    }
    setShareDialogOpen(open);
  };

  const handleLaunchDialogOpenChange = (open) => {
    if (!open && launchDialogOpen) {
      setActiveTab('Design');
    }
    setLaunchDialogOpen(open);
  };

  const captureFlow = async () => {
    const input = document.getElementsByClassName('react-flow__renderer')[0] as HTMLElement; // Replace with your actual container ID
    const canvas = await html2canvas(input, { scale: 1 }); // Adjust scale as needed
    return canvas;
  };

  const exportPdf = async () => {
    try {
      const canvas = await captureFlow();
      const imgData = canvas.toDataURL('image/jpeg', 0.5); // Lower quality JPEG
      const imgWidth = 208; // Example width for A4
      const imgHeight = (canvas.height * imgWidth) / canvas.width; // Maintain aspect ratio
      const pdf = new jsPDF('l', 'mm', 'a4'); // 'p' for portrait, 'mm' for units, 'a4' for page size
      pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight); // Specify JPEG
      pdf.save(`${props.design?.name || 'react-flow'}-diagram.pdf`);

      /* const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('l', 'mm', 'a4'); // 'p' for portrait, 'mm' for units, 'a4' for page size
            const imgWidth = 208; // Example width for A4
            const imgHeight = (canvas.height * imgWidth) / canvas.width; // Maintain aspect ratio
            
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            pdf.save(`${props.design?.name || 'react-flow'}-diagram.pdf`); */
    } catch (error) {
      console.error('Error exporting PDF', error);
    }
  };

  return (
    <Menubar className="px-0 border-x-0 bg-gray-100 border-[#D4D4D8] overflow-hidden">
      <MenubarMenu>
        <MenubarTrigger className="px-[4px] h-[35px] w-[35px] top-[40px] gap-[8px] rounded-[5px] border-[#D4D4D8] border-[1px] bg-white justify-center items-center">
          <a className="text-black relative" href="/">
            <HomeIcon className=" w-[16px] h-[16px] top-[1.33px] left-[2px] text-[#6B7280]" />
          </a>
        </MenubarTrigger>
      </MenubarMenu>
      <MenubarMenu>
        <div className="mx-0 h-9 px-[4px] flex items-center space-x-2 bg-[#f4f4f5] gap-[8px] pt-[5px] pr-[12px] pb-[5px] pl-[12px]">
          <Dialog>
            <DialogTrigger className="inline-flex">
              <Avatar className="w-[24px] h-[24px] rounded-[100px]">
                {' '}
                <AvatarImage src={botProfilePicture} />
              </Avatar>
              <Label
                id="design"
                className="pt-[4px] cursor-pointer px-[12px] text-black text-sm font-medium font-['Inter'] leading-tight lh-[20px] "
              >
                {designName}
              </Label>
              <Edit3Icon className="h-[16px] mt-[3px] w-[16px] text-[#6B7280]" />
            </DialogTrigger>
            <DialogContent className="shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)]">
              <DialogTitle></DialogTitle>
              <DialogDescription>
                <DesignSettingsMetadata
                  design={props.design}
                  edit_callback={props.edit_callback}
                  flows={props.flows}
                />
              </DialogDescription>
            </DialogContent>
          </Dialog>
        </div>
      </MenubarMenu>
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="leftMenu mx-0 p-0 rounded-[6px] bg-white border-[#D4D4D8] border-[1px]"
      >
        <TabsList className="grid w-full grid-cols-5 bg-transparent">
          <TabsTrigger className="px-[6px] py-[4px]" value="Design">
            <Dialog>
              <DialogTrigger asChild>
                <span className=" cursor-pointer">Design</span>
              </DialogTrigger>
              {/*<DesignSettingsMetadata  design={props.design} edit_callback={props.edit_callback} flows={props.flows}/>*/}
            </Dialog>
          </TabsTrigger>
          <TabsTrigger className="px-[6px] py-[4px]" value="Preview">
            <Dialog open={previewDialogOpen} onOpenChange={handlePreviewDialogOpenChange}>
              <DialogTrigger asChild>
                <span className=" cursor-pointer">Preview</span>
              </DialogTrigger>
              <DialogContent className={`preview max-w-screen h-screen overflow-auto p-0`}>
                <DialogTitle className="hide"></DialogTitle>
                {/* <iframe
                  title="Preview"
                  name="preview"
                  className={`rounded-[10px] w-full h-[90%] overflow-auto`}
                  src={`/s/${props.design?._id}/`}
                ></iframe> */}
                <Preview
                  designId={props.design?._id}
                  onClose={() => handlePreviewDialogOpenChange(false)}
                  onRefresh={refresh}
                  isPlaying={playing}
                  togglePlay={togglePlay}
                />
                {/* <DialogFooter>
                  <div className=" bg-black">
                    <Label
                      onClick={togglePlay}
                      className={`rounded-[10px] w-[189.5px]  h-[44px] bg-black p-[10px] gap-[10px] justify-content-center d-flex text-white`}
                    >
                      {playing ? <PauseIcon /> : <PlayIcon />}
                    </Label>
                    <RepeatIcon
                      onClick={refresh}
                      className="refresh rounded-[10px] w-[189.5px] bg-black h-[44px] p-[10px] gap-[10px] justify-content-center d-flex text-white"
                    ></RepeatIcon>
                  </div>
                </DialogFooter> */}
              </DialogContent>
            </Dialog>
          </TabsTrigger>
          <TabsTrigger className="px-[6px] py-[4px]" value="Export">
            <Dialog open={exportDialogOpen} onOpenChange={handleExportDialogOpenChange}>
              <DialogTrigger asChild>
                <span className=" cursor-pointer">Export</span>
              </DialogTrigger>
              <DialogContent className="w-[512px] p-6 bg-white rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] border border-slate-300 flex-col justify-start items-start gap-0 inline-flex">
                <DialogHeader>
                  <DialogTitle className="text-slate-900 text-lg font-semibold font-['Inter'] leading-7 mb-1">
                    Export as PDF
                  </DialogTitle>
                  <DialogDescription>
                    <Label className="leading-[20px] w-[464px] text-slate-500 text-sm font-normal font-['Inter']">
                      Export your current view as PDF (A3 offers best results):
                      <br />
                      <ol className="pl-1">
                        <li className="text-slate-500 text-sm font-normal font-['Inter']">
                          1. Move in the canvas and view what you want to export
                        </li>
                        <li className="text-slate-500 text-sm font-normal font-['Inter']">
                          2. Click on the 'Export' button below
                        </li>
                        <li className="text-slate-500 text-sm font-normal font-['Inter']">
                          3. Select 'Save as PDF'
                        </li>
                      </ol>
                    </Label>

                    <Button variant={'default'} onClick={exportPdf} className="w-full">
                      <FileIcon />
                      Export view as PDF
                    </Button>
                  </DialogDescription>
                  <Separator className="my-3" />

                  <DialogTitle className="text-black text-lg font-semibold font-['Inter'] leading-none mb-2 mt-1">
                    Export as Video
                  </DialogTitle>
                  <DialogDescription>
                    <Label className="text-[14px] mb-3 text-slate-500 text-sm font-normal font-['Inter']">
                      Export your design as video and get it delivered via email. Be advised:
                      exports take on average 2-3 minutes.
                    </Label>

                    {/*<div className="w-full inline-flex p-3">
                                                <span className="w-2/5">Status</span>
                                                <span className="w-2/5">Requested time</span>
                                                <span className="w-1/5"> <RefreshCcwIcon className='refreshButton' onClick={retrieveExports} /></span>
                                            </div>
                                            <hr/>
                                            {videoExports.map((exportItem,i) => (
                                                videoExports.length - 1 === i  && (
                                                    <div className="w-full inline-flex ">
                                                        <span className="w-2/5 text-break">{exportItem.status}</span>
                                                        <span className="w-2/5"></span>
                                                        <span className="w-1/5">
                                                        {exportItem.status == 'completed' && (
                                                            // <a target="_blank" href={`http://localhost:3000/designs/${props.design?._id}/video`}>Download</a>
                                                            <a target="_blank" href={exportItem.url}>Download</a>
                                                        )}
                                                    </span>
                                                    </div>
                                                )
                                            ))}
                                            {videoExports.length == 0 && (
                                                <span className="w-full opacity">No export requested yet!</span>
                                            )}
                                             */}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="w-full">
                  <Button variant={'default'} onClick={triggerVideoExport} className="w-full">
                    <VideoIcon />
                    Export Flow as Video
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsTrigger>
          <TabsTrigger className="px-[6px] py-[4px]" value="Share">
            <Dialog open={shareDialogOpen} onOpenChange={handleShareDialogOpenChange}>
              <DialogTrigger asChild onClick={copyShareLink}>
                <span className=" cursor-pointer">Share</span>
              </DialogTrigger>
              <DialogContent className="w-[418px] p-6 bg-white rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] border border-slate-300 flex-col justify-start items-start gap-4 inline-flex">
                <DialogHeader>
                  <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                    Launch design
                  </DialogTitle>
                  <DialogDescription>
                    <Label className="pb-2 text-slate-500 text-sm font-normal font-['Inter'] leading-tight">
                      Upon sharing, anyone will have access to view this file – share settings will
                      soon be available.
                    </Label>
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  {' '}
                  <div className="flex w-full max-w-sm items-center space-x-2 ">
                    <Input
                      className="w-[220px] h-[36px] gap-[6px]"
                      type="text"
                      defaultValue={shareLink}
                    />
                    <Button variant={'default'} onClick={copyShareLink}>
                      Copy Share link
                    </Button>
                  </div>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsTrigger>
          <TabsTrigger className="px-[6px] py-[4px]" value="Launch">
            <Dialog open={launchDialogOpen} onOpenChange={handleLaunchDialogOpenChange}>
              <DialogTrigger asChild>
                <span className=" cursor-pointer">Test</span>
              </DialogTrigger>
              <DialogContent className="w-[382px] p-[17px] bg-white rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] border border-slate-300 flex-col justify-start items-start gap-4 inline-flex">
                <DialogHeader>
                  <DialogTitle className="text-black text-base font-semibold font-['Inter'] leading-none">
                    Test design
                  </DialogTitle>
                  <DialogDescription>
                    <label className="pb-2 text-gray-400 text-sm font-normal font-['Inter'] leading-tight">
                      Once you are happy with your design you can test the flow with a test number
                      that is a tester on an RBM Agent.
                    </label>
                  </DialogDescription>
                  <Separator className="my-2" />
                  {/* <DialogTitle>
                                            <div><span
                                                className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight">Use </span><span
                                                className="text-slate-900 text-sm font-medium font-['Inter'] underline leading-tight">Mobucks</span><span
                                                className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight"> to test this campaign (</span><span
                                                className="text-slate-900 text-sm font-medium font-['Inter'] underline leading-tight">get help</span><span
                                                className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight">)</span>
                                            </div>
                                        </DialogTitle> */}
                  <DialogDescription>
                    <Label className="text-black">Enter phone number to receive test RCS</Label>
                    <Textarea
                      className="mt-1 pt-2 pb-3 h-20 pl-3 pr-14 text-slate-900 text-sm font-normal font-['Inter'] leading-tight resize-none"
                      placeholder=""
                      onChange={(e) => setMsisdn(e.target.value)}
                    />
                    <Label className="mt-3 text-black">
                      Enter the RBM AgentID the number(s) is a tester for
                    </Label>

                    <Input
                      className="mt-1 h-10 pl-3 pr-14 py-2 text-slate-900 text-sm font-normal font-['Inter'] leading-tight"
                      type="text"
                      placeholder="Agent ID"
                      onChange={(e) => setAgentId(e.target.value)}
                    />
                    <DialogClose asChild>
                      <Button
                        variant={'default'}
                        className="p-2 mt-4 w-full"
                        type="submit"
                        onClick={callMobucksApi}
                      >
                        <MessageCircleIcon />
                        Test RCS campaign
                      </Button>
                    </DialogClose>
                    <Separator className="my-3" />
                    <DialogClose asChild>
                      <Button
                        variant={'default'}
                        className="p-2 w-full border border-black bg-white text-black"
                        type="submit"
                        onClick={() =>
                          window.open(
                            `${MrsApi.baseUrl}/designs/${props.design?._id}/json`,
                            '_blank',
                            'noreferrer',
                          )
                        }
                      >
                        <Code2Icon />
                        View JSON
                      </Button>
                    </DialogClose>
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>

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
                  Keep Designing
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
                  The campaign has been sent to all, but some numbers encountered issues. Please
                  contact{' '}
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
                  Keep Designing
                </Button>
              </DialogContent>
            </Dialog>
            {/* Error Dialog End*/}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </Menubar>
  );
};
