import React, {useEffect, useRef, useState} from 'react';
import {Folder} from '@/utils/types';
import {Row, Col, OverlayTrigger, Button, Tooltip} from "react-bootstrap";
import ReactTimeago from 'react-timeago';
import './DesignRow.scss'
import {
    Dialog, DialogClose,
    DialogContent,
    DialogDescription, DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command"
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Image} from "react-bootstrap";
import {Button as Btn} from "@/components/ui/button.tsx"
import {Ellipsis, Trash2} from "lucide-react";


interface FolderRowProps {
    folder: Folder;
    delete_callback: (folderId: string) => void;
    callback?: () => void;
    editFolderName_callback: (folderName: string) => void;
}


export const FolderRow = (props: FolderRowProps) => {
    const [folderName, setFolderName] = useState(props.folder.name);
    const handleDeleteClick = (event: React.MouseEvent) => {
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        props.delete_callback(props.folder._id);
    };
    const handleFolderNameClick = (event: React.MouseEvent) => {
        event.stopPropagation(); // <-- Prevents the click event from propagating to the wrapping div
        if (props.folder.name !== folderName) {
            props.editFolderName_callback(folderName);
        }
    };

    const activeMenuTab = (event: React.MouseEvent) => {
        event.stopPropagation();
        props.callback();
    };

    const tooltip = (label: string) => (
        <Tooltip id="tooltip">
            {label}
        </Tooltip>
    );

    return (
        <Row className="align-items-center design-row shadow-sm border ">
            <Col md={1} className=" align-items-center" onClick={activeMenuTab}>
                <Image className="w-25 rounded-full" src="/folder-closed.svg"/>
            </Col>
            <Col md={8} className="design-name">
                <div
                    className="py-1 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-black text-lg font-semibold">
                    <CommandItem>{props.folder.name}</CommandItem>
                </div>
                <div className="py-1 inline-flex">
                    <img src="/calendar-days.svg"/>
                    <label>Created - </label>
                    <ReactTimeago className="px-2" date={props.folder.created_at}/>
                </div>
            </Col>
            <Col md={3} className=" align-items-center">
                <Dialog>
                    <DialogTrigger asChild>
                        {/*<Button className="">*/}
                       <Ellipsis/>
                        {/*</Button>*/}
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px] gap-3 p-3">
                        <DialogHeader>
                            <DialogTitle className="text-black text-base font-medium leading-none">Edit
                                Folder</DialogTitle>
                            <DialogDescription
                                className="text-slate-400 text-sm font-normal leading-tight">
                                Make edits to this folder or get rid of it. Don’t worry about your designs in it. These
                                will continue to exist.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="bg-white rounded-md  justify-between  inline-flex">
                            <div className="justify-start w-9/12">
                                <Input className="text-black text-sm font-normal font-['Inter'] leading-tight"
                                       id="editFolder"
                                       defaultValue={props.folder.name}
                                       onChange={(e) => setFolderName(e.target.value)}
                                />
                            </div>
                            <div className="justify-end">
                                <DialogClose asChild>
                                    <Btn type="button"
                                         onClick={handleFolderNameClick}
                                         className="px-4 py-2 bg-black rounded-md justify-right items-center ">
                                        <div
                                            className="text-white text-sm font-medium font-['Inter'] leading-tight">Save
                                        </div>
                                    </Btn>
                                </DialogClose>
                            </div>

                        </div>
                        <div className="h-[0px] bg-white w-full justify-start items-start inline-flex ">
                            <div className="self-stretch h-[0px] w-full border-1 border-slate-100"></div>
                        </div>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Btn type="button" variant="destructive" onClick={handleDeleteClick}
                                     className="h-10 px-4 py-2  rounded-md justify-center items-center gap-2 inline-flex">
                                    <div className="w-4 h-4 relative overflow-hidden"><Trash2/></div>
                                    <div className="text-white text-sm font-medium font-['Inter'] leading-normal">Delete
                                        Folder
                                    </div>
                                </Btn>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </Col>
        </Row>
    )
}
