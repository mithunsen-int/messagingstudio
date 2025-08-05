import React, {useEffect, useState} from 'react';
import { Folder } from '@/utils/types';
import { Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";
import ReactTimeago from 'react-timeago';
import { MrsApi } from '@/utils/MrsApi';
import './FolderBreadcrumb.scss'
import { RiArrowRightSLine } from 'react-icons/ri';
import { Label } from "@/components/ui/label"
import {User} from "lucide-react";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface FolderBreadcrumbProps {
    currentFolder?: string;
    callback: (folder?: string) => void;
}

export const FolderBreadcrumb = (props: FolderBreadcrumbProps) => {

    const [foldersPath, setFoldersPath] = React.useState<Folder[]>([]); // array of folders from root to current folder
    const [username, setUsername] = React.useState('');
    const rebuildPath = async () => {
        //TODO: the following seems buggy. always use currentfolder as the current folderId
        if (!props.currentFolder) {
            setFoldersPath([]);
            return;
        }
        const allFolders = await MrsApi.getFolders() as any as Folder[];
        // this allFolders is now an array of folders. Each folder object has a .folder field that is the parent folder id
        let currentFolder = allFolders.find(folder => folder._id === props.currentFolder); // Use props.currentFolder here

        const newPath: Folder[] = [];
        while (currentFolder) {
            newPath.unshift(currentFolder);  // Add to the beginning of our path
            currentFolder = allFolders.find(folder => folder?._id === currentFolder?.folder); // Compare to currentFolder.folder
        }
        setFoldersPath(newPath);
    }
    const getUserName = async () => {
        const username = await MrsApi.getUserName();
        setUsername(username);
    }

    useEffect(() => {
        rebuildPath();
        getUserName();
    }, [props.currentFolder]);

    return (
        <Row className="justify-content-left align-items-left breadcrumb-row">
            <Col xs={12} md={12} lg={12}>
                <span className=" text-black text-lg font-semibold">Hi {username}!</span>
                <Label className="text-black text-lg font-light">
                    You have created 3x RCS bots. Your current plans allows you to create and export up to 15x more – if you would like to upgrade, please visit billing.
                </Label>
            </Col>
        </Row>
    )
}
