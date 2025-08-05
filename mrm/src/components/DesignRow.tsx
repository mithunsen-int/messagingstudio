import React, {useEffect, useRef, useState} from 'react';
import {Design, Folder, UploadedImage} from '@/utils/types';
import {Form} from "react-bootstrap";
import {Button, Button as Btn} from "@/components/ui/button.tsx"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar";
import {FolderDropdown} from "@/components/FolderDropdown.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {MrsApi} from "@/utils/MrsApi.ts";
import {ApiError} from "@/utils/MobucksApi.ts";
import {
    BrushIcon,
    CalendarDaysIcon,
    CircleUserIcon,
    CopyIcon, EditIcon,
    FolderClosedIcon, FolderTreeIcon,
    Image as ImageIcon,
    Save,
    Trash2, Trash2Icon
} from "lucide-react";
import CustomLine from "@/components/CustomLine.tsx";
import SpinLoader from "@/components/SpinLoader.tsx";
import axios from "axios";
import {Separator} from "@/components/ui/separator.tsx";
import {BotMetadata} from "@/components/BotMetadata.tsx";


interface DesignRowProps {
    design: Design;
    edit_callback: (design: Design) => void;
    move_callback: (design: Design) => void;
    clone_callback: (design: Design) => void;
    delete_callback: (designId: string) => void;
}

export const DesignRow = (props: DesignRowProps) => {
    const [navigateTo, setNavigateTo] = React.useState<string | undefined>(undefined);
    const [activateButton, setActivateButton] = React.useState(false);
    //name of the new design (default: design_name [CLONE])
    const [cloneDesignName, setCloneDesignName] = React.useState(props.design.name + " [CLONE]");
    const [cloneDesignDescription, setCloneDesignDescription] = React.useState("");

    const [cloningInFolder, setCloningInFolder] = useState<string | undefined>(props.design.folder ?? undefined);
    const [movingInFolder, setMovingInFolder] = useState<string | undefined>(undefined);
    const [createFolderNameAndMove, setCreateFolderNameAndMove] = useState<string | undefined>(undefined);

    const [folder, setFolder] = useState<Folder>();

    const getFolder = async (folderId?: string) => {
        return  MrsApi.getFolder(folderId);
    }
    useEffect(() => {
        if (props.design.folder){
            getFolder(props.design.folder).then(folder=>{
                setFolder(folder);
            })
        }
    },[])


    const handleFolderClick = async (event: React.MouseEvent) => {
        //TODO check if is move or move and create
        let response: Folder | ApiError = undefined
        if (createFolderNameAndMove) {
            try {
                response = await MrsApi.newFolder(createFolderNameAndMove, movingInFolder)
                props.design.folder = response._id;
            } catch (error) {
                console.log(error);
                return;
            }
        } else {
            props.design.folder = movingInFolder;

        }
        setCreateFolderNameAndMove(undefined);
        setMovingInFolder(undefined);
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        props.move_callback(props.design);

    };

    const handleCloneClick = (event: React.MouseEvent) => {
        props.design.name = cloneDesignName;
        props.design.bot_description = cloneDesignDescription;
        props.design.folder = cloningInFolder;
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        props.clone_callback(props.design);
    };
    const handleDeleteClick = (event: React.MouseEvent) => {
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        props.delete_callback(props.design._id);
    };

    return (
        <>
        <div className="w-full h-[100px] p-[17px] bg-white rounded-md border border-gray-200 justify-start items-start gap-4 inline-flex">
            <a href={`/flowBuilder/${props.design._id}/edit`} key={`${props.design._id}`}>
            <Avatar>
                <AvatarImage src={props.design.bot_profile_picture} />
                <AvatarFallback><CircleUserIcon/></AvatarFallback>
            </Avatar>
            </a>
            <div className="flex-col justify-start items-start gap-[5px] inline-flex">

                <div className="text-slate-900 text-sm font-semibold leading-tight">
                    <a href={`/flowBuilder/${props.design._id}/edit`} key={`${props.design._id}`} className="text-decoration-none text-slate-900">{props.design.name}</a>
                </div>
                    <div className="text-slate-900 text-sm font-normal font-['Inter'] leading-tight no-underline text-decoration-none">
                        <a href={`/flowBuilder/${props.design._id}/edit`} key={`${props.design._id}`} className="text-decoration-none text-slate-900">
                        {props.design.bot_description && props.design.bot_description.length > 40 ?
                        `${props.design.bot_description.substring(0, 40)}...` : props.design.bot_description
                    }</a>
                </div>
                <div className="justify-start items-start gap-2.5 inline-flex">
                    <div className="justify-start items-center gap-1 flex">
                        <div className="w-4 h-4 relative overflow-hidden" >
                            <CalendarDaysIcon className="text-gray-400 w-4 h-4"/>
                        </div>
                        <div className="text-gray-400 text-xs font-normal font-['Inter'] leading-none">
                            <a href={`/flowBuilder/${props.design._id}/edit`} key={`${props.design._id}`} className="text-decoration-none text-slate-900">
                                Created – {`${new Date(props.design.created_at).toDateString().slice(4, 16)}`}
                            </a>
                        </div>
                    </div>
                    {folder && folder.name && <div className="justify-start items-center gap-1 flex">
                        <FolderClosedIcon className="text-gray-400 w-4 h-4"/>
                        <div className="text-gray-400 text-xs font-normal font-['Inter'] leading-none">
                            {folder?.name}</div>
                    </div>}
                </div>
            </div>

            <div className="grow shrink basis-0 self-stretch px-4 justify-end items-center gap-4 flex">
                <div className="px-2.5 justify-start items-center gap-4 flex">
                    <div className="w-5 h-5 relative overflow-hidden">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Trash2Icon className="w-5 h-5 relative overflow-hidden text-gray-400"/>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                                <DialogHeader>
                                    <DialogTitle className="text-black text-base font-medium  leading-none">
                                        Delete Design
                                    </DialogTitle>
                                    <DialogDescription className="text-slate-400 text-sm font-normal  leading-tight">
                                        Are you sure you want to delete the design?
                                    </DialogDescription>
                                </DialogHeader>
                                <CustomLine/>
                                <div className="flex items-center space-x-2">
                                    <div className=" flex-1 ">
                                        <div className="text-slate-900 text-sm font-medium leading-tight pb-1.5">
                                            Type the name to confirm -
                                            <span className="font-bold"> {props.design.name}</span>
                                        </div>
                                        <Input
                                            className="border border-slate-300 text-sm font-normal w-full leading-tight"
                                            id="deleteDesign"
                                            placeholder="Type the design name to confirm..."
                                            onChange={(e) => {
                                                if (e.target.value.replace(/\s/g, "") === props.design.name.replace(/\s/g, "")) {
                                                    setActivateButton(true)
                                                } else {
                                                    setActivateButton(false);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <DialogClose asChild>
                                    <Button type="submit" variant={(!activateButton ? 'default' : 'destructive')} size="sm"
                                         className={"text-white text-sm font-medium  leading-normal py-[20px]" + (!activateButton ? ' disabled opacity-20 ' : '')}
                                         onClick={handleDeleteClick}>
                                        <Trash2/> Delete Design
                                    </Button>
                                </DialogClose>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <div className="w-5 h-5 relative overflow-hidden">
                        <Dialog>
                            <DialogTrigger asChild>
                                <FolderTreeIcon className="w-5 h-5 relative overflow-hidden text-gray-400"/>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                                <DialogHeader>
                                    <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                                        Move Design
                                    </DialogTitle>
                                    <DialogDescription
                                        className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                                        Select or create a folder to move a design.
                                    </DialogDescription>
                                </DialogHeader>
                                <CustomLine/>
                                <div className="flex flex-column items-left ">
                                    <div className="pb-1.5 text-slate-900 text-sm font-medium font-['Inter'] leading-tight">Move to folder</div>
                                    <div className="">
                                        <Form.Group controlId="formDesignName">
                                            <FolderDropdown callback={setMovingInFolder} currentFolder={movingInFolder} design={props.design} type='design' />
                                        </Form.Group>
                                    </div>
                                    <div className="pt-1.5">
                                        <DialogClose asChild>
                                    <Btn type="submit" variant="default" size="sm" onClick={handleFolderClick}
                                         className="text-white text-sm font-medium  leading-normal py-[18px]">
                                        Move to Folder
                                    </Btn>
                                        </DialogClose>
                                    </div>
                                </div>
                                <Separator/>
                                <div className="grid grid-flow-row grid-cols-3   items-center">
                                    <div className="row-start-1 col-start-1 col-span-2 ">
                                        <div
                                            className="text-black text-sm font-medium leading-[14px] pb-1.5">
                                            Create a new folder
                                        </div>
                                    </div>
                                    <div className="row-start-2 col-start-1 col-span-2 pr-2">
                                        <Input
                                            className="border border-slate-300 text-sm font-normal leading-tight"
                                            id="link"
                                            placeholder="Name your folder"
                                            onChange={(e) => setCreateFolderNameAndMove(e.target.value)}
                                        /></div>
                                    <div className="row-start-2  col-start-3  ">
                                        <DialogClose asChild>
                                            <div>
                                                <Btn type="submit" variant="default" size="sm" onClick={handleFolderClick}
                                                     className="text-white text-sm font-medium  leading-normal py-[18px]">
                                                    Create & Move
                                                </Btn>
                                            </div>
                                        </DialogClose></div>

                                </div>

                            </DialogContent>
                        </Dialog>
                    </div>
                    <div className="w-5 h-5 relative overflow-hidden">
                        <Dialog>
                            <DialogTrigger asChild>
                                <CopyIcon className="w-5 h-5 relative overflow-hidden text-gray-400"/>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                                <DialogHeader>
                                    <DialogTitle className="h-11 flex-col justify-start items-start gap-2 flex">

                                        <div className="text-black text-base font-medium leading-none">
                                            Clone Design
                                        </div>
                                        <div className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                                            Clone your design to duplicate it as a template.
                                        </div>
                                    </DialogTitle>
                                    <CustomLine/>
                                </DialogHeader>

                                <div className="flex items-center space-x-2">
                                    <div className=" flex-1 ">
                                        <div
                                            className="text-slate-900 text-sm font-medium leading-tight pb-1.5">Name your
                                            clone
                                        </div>
                                        <Input
                                            id="cloneDesign"
                                            defaultValue={`${props.design.name} [CLONE]`}
                                            onChange={(e) => setCloneDesignName(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <div className="flex-1">

                                        <div
                                            className="text-black text-sm font-medium leading-[14px] pb-1.5">
                                            Describe your clone
                                        </div>
                                        <Textarea rows={3}
                                                  className=" text-sm font-normal leading-tight"
                                                  id="cloneDesign"
                                                  placeholder="Your description goes here"
                                                  onChange={(e) => setCloneDesignDescription(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <div className="grid flex-1 gap-2">
                                        <Form.Group controlId="formDesignName">
                                            <FolderDropdown callback={setCloningInFolder} currentFolder={cloningInFolder} design={props.design}
                                                            placeHolderText="Select a folder for this clone" type='design'/>
                                        </Form.Group>
                                    </div>

                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Btn type="submit" variant="default" size="sm"
                                             className="text-white text-sm font-medium  leading-normal py-[20px]"
                                             onClick={handleCloneClick}>
                                            <CopyIcon/> Clone Design
                                        </Btn>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <div className="w-5 h-5 relative overflow-hidden">
                       <BotMetadata design={props.design} edit_callback={props.edit_callback}/>
                    </div>
                </div>
                <div className="h-7 w-7 p-1 bg-black rounded-md border border-black justify-center items-center gap-2 inline-flex">
                    <a href={`/flowBuilder/${props.design._id}/edit`}><BrushIcon className="text-white w-4 h-4"/></a>
                </div>
            </div>
        </div>
    <div className="pb-3"></div>
</>
    )
}
