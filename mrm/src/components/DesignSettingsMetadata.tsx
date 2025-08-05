import CustomLine from '@/components/CustomLine.tsx';
import SpinLoader from '@/components/SpinLoader.tsx';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx';
import { Button as Btn } from '@/components/ui/button.tsx';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx';
import { Input } from '@/components/ui/input.tsx';
import { Label } from '@/components/ui/label';
import { SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea.tsx';
import { MrsApi } from '@/utils/MrsApi.ts';
import { Design, Flow } from '@/utils/types.tsx';
import { Select, SelectGroup, SelectValue } from '@radix-ui/react-select';
import axios from 'axios';
import { Image as ImageIcon, Save } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface DesignProps {
  design: Design;
  edit_callback: (design: Design) => void;
  flows: Flow[];
}

export const DesignSettingsMetadata = (props: DesignProps) => {
  const [designVar, setDesign] = useState(props.design);
  const [editBotProfilePicture, setEditBotProfilePicture] = React.useState(
    props.design?.bot_profile_picture,
  );
  const [loading, setLoading] = useState(false);
  const [editDesignName, setEditDesignName] = useState(props.design?.name);
  const [editDesignBotName, setEditDesignBotName] = useState(props.design?.bot_name);
  const [editDesignDescription, setEditDesignDescription] = useState(props.design?.bot_description);
  const [startingFlowSelected, setStartingFlowSelected] = useState<Flow | undefined>(undefined);
  const [startingFlowIdSelected, setStartingFlowIdSelected] = useState<string | undefined>(
    undefined,
  );
  const [firstFlowsOptions, setFirstFlowsOptions] = useState<Flow[]>([]);
  const fileUploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (props.design) {
      setDesign(props.design); // Update state when props.design changes
      setEditBotProfilePicture(props.design.bot_profile_picture);
      setEditDesignDescription(props.design.bot_description);
      setEditDesignBotName(props.design.bot_name);
      setEditDesignName(props.design.name);
      fetchFirstFlowInfo(props.design._id);
    }
  }, [props.design]);

  useEffect(() => {}, [
    editDesignName,
    editDesignBotName,
    editDesignDescription,
    startingFlowSelected,
    startingFlowIdSelected,
  ]);

  useEffect(() => {
    if (props.design?.first_flow) {
      setStartingFlowIdSelected(props.design.first_flow);
    }
  }, [props.design.first_flow]);

  useEffect(() => {
    console.log('startingFlowIdSelected', startingFlowIdSelected);
    if (startingFlowIdSelected) {
      const selectedFlow = firstFlowsOptions.find((flow) => {
        return flow._id === startingFlowIdSelected;
      });
      setStartingFlowSelected(selectedFlow);
    }
  }, [firstFlowsOptions, startingFlowIdSelected]);

  const fetchFirstFlowInfo = async (designId: string) => {
    try {
      const firstFlows = await MrsApi.getFirstFlow(designId);
      if (!firstFlows || !Array.isArray(firstFlows) || firstFlows.length === 0) {
        console.error('No flows found for design ID:', designId);
        return;
      }
      console.log('First flow:', firstFlows);
      if (firstFlows && firstFlows.length > 0) {
        console.log('firstFlows', firstFlows);
        setFirstFlowsOptions(firstFlows);
      }
    } catch (error) {
      console.error('Error fetching first flow:', error);
      setFirstFlowsOptions([]);
    }
  };

  const handleEditClick = () => {
    const updatedDesign = {
      ...designVar, // Spread previous state
      name: editDesignName,
      bot_name: editDesignBotName,
      bot_description: editDesignDescription,
      bot_profile_picture: editBotProfilePicture,
      first_flow: startingFlowIdSelected?.toString(),
    };
    setDesign(updatedDesign); // Update state
    props.edit_callback(updatedDesign);
  };
  const handleSelect = (e) => {
    setStartingFlowIdSelected(e);
  };

  /* useEffect(() => {
    let defaultStartingPoint = props.flows[0];
    if (props.design?.first_flow) {
      for (let i = 0; i < props.flows.length; i++) {
        if (props.flows[i]._id == props.design.first_flow) {
          defaultStartingPoint = props.flows[i];
        }
      }
    }
    if (defaultStartingPoint) {
      setStartingFlowSelected(defaultStartingPoint);
      setStartingFlowIdSelected(defaultStartingPoint._id);
    }
  }, [props.flows]);

  useEffect(() => {
    for (let i = 0; i < props.flows.length; i++) {
      if (props.flows[i] && props.flows[i]._id == startingFlowIdSelected) {
        setStartingFlowSelected(props.flows[i]);
      }
    }
  }, [startingFlowIdSelected]); */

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
          console.log('response!!', response.data.url);
          setEditBotProfilePicture(response.data.url);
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

  function handleImageUpload(e) {
    e.preventDefault();
    fileUploadRef.current!.click();
  }
  function backToDesign() {
    document.getElementById('design').click();
  }
  return (
    <>
      <DialogContent className="w-[425px] gap-3 p-3 shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)]">
        <DialogHeader>
          <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
            Design Settings
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
            Change all details for this design below. If you would like to delete or duplicate it,
            please do so from the{' '}
            <span className="cursor-pointer text-decoration-underline" onClick={backToDesign}>
              dashboard
            </span>
            .
          </DialogDescription>
        </DialogHeader>
        <CustomLine />
        <div className="w-[384px] flex items-center space-x-2">
          <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight">
            <div className="pb-3"> Bot Icon</div>
            <form id="uploadImageForm" encType="multipart/form-data">
              <Btn
                type="submit"
                onClick={handleImageUpload}
                className="flex-center  bottom-1 left-full h-9 w-9 rounded-full"
              >
                <Avatar className="w-[50px] h-[50px] bg-slate-200 rounded-full">
                  <AvatarImage
                    src={editBotProfilePicture || props.design?.bot_profile_picture}
                    className=""
                  />
                  <AvatarFallback>
                    <ImageIcon />
                  </AvatarFallback>
                </Avatar>
              </Btn>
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
        <div className="w-[384px] flex items-center space-x-2">
          <div className=" flex-1 ">
            <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">Bot Name</div>
            <Input
              className="border border-slate-300 text-sm font-normal w-full leading-tight"
              id="link"
              defaultValue={props.design?.bot_name}
              onChange={(e) => setEditDesignBotName(e.target.value)}
            />
          </div>
        </div>
        <div className="w-[384px] flex items-center space-x-2">
          <div className="flex-1 w-[384px] ">
            <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
              <Label className="mb-[8px]"> Starting Message</Label>
              {/* {startingFlowSelected && (
                <div>
                  <Select value={startingFlowSelected._id} onValueChange={handleSelect}>
                    <SelectTrigger className="w-full border border-gray-300 rounded-md">
                      <SelectValue placeholder={startingFlowSelected.name} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {props.flows.map((flow, index) => (
                          <SelectItem key={index} value={flow._id}>
                            {flow.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              )} */}
              <div>
                <Select value={startingFlowIdSelected} onValueChange={handleSelect}>
                  <SelectTrigger className="w-full border border-gray-300 rounded-md">
                    <SelectValue placeholder={startingFlowSelected?.name} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {firstFlowsOptions.map((flow, index) => (
                        <SelectItem key={index} value={flow._id}>
                          {flow.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
        <div className="w-[384px] flex items-center space-x-2">
          <div className="flex-1">
            <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
              <Label className="mb-[8px]"> Show ID?</Label>
              <Select>
                <SelectTrigger className="w-full t-[10px]">
                  <SelectValue placeholder="False" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="true">True</SelectItem>
                    <SelectItem value="false">False</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <CustomLine />
        <div className="w-[384px] flex items-center space-x-2">
          <div className=" flex-1 ">
            <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
              Design Name
            </div>
            <Input
              className="border border-slate-300 text-sm font-normal w-full leading-tight"
              id="link"
              defaultValue={props.design?.name}
              onChange={(e) => setEditDesignName(e.target.value)}
            />
          </div>
        </div>
        <div className="w-[384px] flex items-center space-x-2">
          <div className="flex-1">
            <div className="text-black text-sm font-medium leading-[14px] pb-1.5">
              Design Description
            </div>
            <Textarea
              rows={3}
              className=" text-sm font-normal leading-tight"
              id="link"
              defaultValue={props.design?.bot_description}
              onChange={(e) => setEditDesignDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter className="w-[384px] ">
          <DialogClose asChild>
            <Btn
              variant="outline"
              size="lg"
              className=" w-full text-sm font-medium  leading-normal py-[20px]"
            >
              Cancel
            </Btn>
          </DialogClose>
          <DialogClose asChild>
            <Btn
              type="submit"
              variant="default"
              size="lg"
              className="text-white text-sm font-medium  leading-normal py-[20px]"
              onClick={handleEditClick}
            >
              <Save /> Save Changes
            </Btn>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </>
  );
};
