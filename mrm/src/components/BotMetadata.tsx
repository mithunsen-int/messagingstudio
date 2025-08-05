import {
    Dialog, DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog.tsx";
import {EditIcon, Image as ImageIcon, Save} from "lucide-react";
import CustomLine from "@/components/CustomLine.tsx";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar.tsx";
import SpinLoader from "@/components/SpinLoader.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button as Btn} from "@/components/ui/button.tsx";
import React, {useRef, useState} from "react";
import {Design} from "@/utils/types.tsx";
import axios from "axios";
import {MrsApi} from "@/utils/MrsApi.ts";

interface DesignProps {
    design: Design;
    edit_callback: (design: Design) => void;
}

export const BotMetadata = (props: DesignProps) => {
    const [editBotProfilePicture, setEditBotProfilePicture] = React.useState(props.design.bot_profile_picture);
    const [loading, setLoading] = useState(false);
    const [editDesignName, setEditDesignName] = useState("");
    const [editDesignDescription, setEditDesignDescription] = useState("");

    const fileUploadRef = useRef<HTMLInputElement>(null);

    const handleEditClick = (event: React.MouseEvent) => {
        props.design.name = editDesignName;
        props.design.bot_description = editDesignDescription;
        props.design.bot_profile_picture = editBotProfilePicture;
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        props.edit_callback(props.design);
    };

    async function uploadImageDisplay() {
        try {
            if (fileUploadRef && fileUploadRef.current && fileUploadRef.current.files) {
                setLoading(true);
                const uploadedFile = fileUploadRef.current.files[0];
                const formData = new FormData();
                formData.append("file", uploadedFile);

                try {
                    const client = axios.create({
                        baseURL: MrsApi.baseUrl,
                        headers: {
                            'Content-Type': 'multipart/form-data',
                            Accept: 'application/json, text/plain, */*'
                        },
                        withCredentials: true // Enable sending cookies
                    });
                    const response = await client.post('/upload', formData);
                    console.log("response!!", response.data.url)
                    setEditBotProfilePicture(response.data.url)

                } catch (error) {
                    console.error('Error uploading file:', error);
                    // setError('Error uploading file. Please try again.');
                } finally {
                    // setUploading(false);
                    setLoading(false);
                }
            }
        } catch (error) {
            console.log(error)
            //setLogoUrl(DefaultImage);
        }
    }

    function handleImageUpload(e) {
        e.preventDefault();
        fileUploadRef.current!.click();

    }

    return (
        <Dialog onOpenChange={() => setEditBotProfilePicture("")}>
            <DialogTrigger asChild>
                <EditIcon className="w-5 h-5 relative overflow-hidden text-gray-400"/>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                <DialogHeader>
                    <DialogTitle
                        className="text-black text-base font-medium font-['Inter'] leading-none">
                        Edit Design
                    </DialogTitle>
                    <DialogDescription
                        className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                        Edit your RCS bot design.
                    </DialogDescription>
                </DialogHeader>
                <CustomLine/>
                <div className="flex items-center space-x-2">
                    <div className="text-slate-900 text-sm font-medium font-['Inter'] leading-tight">
                        <div className="pb-3"> Edit your design icon</div>
                        <form id="uploadImageForm" encType='multipart/form-data'>
                            <button type="submit" onClick={handleImageUpload}
                                    className="flex-center  bottom-1 left-full h-9 w-9 rounded-full">
                                <Avatar className="w-[50px] h-[50px] bg-slate-200 rounded-full">
                                    <AvatarImage src={editBotProfilePicture || props.design.bot_profile_picture} className=""/>
                                    <AvatarFallback><ImageIcon/></AvatarFallback>
                                </Avatar>
                            </button>
                            <input type="file" id="file"
                                   accept="image/png, image/jpeg, image/svg+xml"
                                   ref={fileUploadRef}
                                   onChange={uploadImageDisplay}
                                   hidden/>
                        </form>
                        <SpinLoader isLoading={loading}/>
                        {/*<FileUploader onUpload={fileUploadedHandler} />*/}
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className=" flex-1 ">
                        <div
                            className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
                            Edit your design name
                        </div>
                        <Input
                            className="border border-slate-300 text-sm font-normal w-full leading-tight"
                            id="link"
                            defaultValue={props.design.name}
                            onChange={(e) => setEditDesignName(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <div className="flex-1">

                        <div
                            className="text-black text-sm font-medium leading-[14px] pb-1.5">
                            Edit your design description
                        </div>
                        <Textarea rows={3}
                                  className=" text-sm font-normal leading-tight"
                                  id="link"
                                  defaultValue={props.design.bot_description}
                                  onChange={(e) => setEditDesignDescription(e.target.value)}
                        />
                    </div>
                </div>
                <DialogClose asChild>
                    <Btn type="submit" variant="default" size="sm"
                         className="text-white text-sm font-medium  leading-normal py-[20px]"
                         onClick={handleEditClick}>
                        <Save/> Save Changes
                    </Btn>
                </DialogClose>
            </DialogContent>
        </Dialog>
    )

}
