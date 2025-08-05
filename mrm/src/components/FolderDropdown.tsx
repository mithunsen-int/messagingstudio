import React, { useEffect } from 'react';
import { Design, Folder } from '@/utils/types';
import { Row, Col, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import ReactTimeago from 'react-timeago';
import { MrsApi } from '@/utils/MrsApi';
import './FolderBreadcrumb.scss';
import { RiArrowRightSLine } from 'react-icons/ri';
import { FileManager } from '@/utils/FileManager';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Campaign } from '@/utils/campaignTypes';

interface FolderDropdownProps {
  currentFolder?: string;
  callback: (folder?: string) => void;
  placeHolderText?: string;
  design?: Design;
  campaign?: Campaign;
  type?: 'design' | 'campaign';
}

type FolderDropdownChoice = {
  name: string; //this is the name of the chooice; it is a path to the folder, like All > Folder1 > Folder2
  folderId: string; //this is the id of the target folder, the last in the path above
};

export const FolderDropdown = (props: FolderDropdownProps) => {
  if (!props.type) {
    props.type = 'design';
  }

  const [folderChoices, setFolderChoices] = React.useState<FolderDropdownChoice[]>([]); // array of folders from root to current folder
  const [currentDropDownSelected, setCurrentDropDownSelected] = React.useState<
    FolderDropdownChoice | undefined
  >(undefined);

  const buildPathToFolder = (folderId: string, allFolders: Folder[]): string => {
    let path = [];
    let currentFolder = allFolders.find((folder) => folder._id === folderId);

    while (currentFolder) {
      path.unshift(currentFolder.name); // Add to the beginning of our path
      currentFolder = allFolders.find((folder) => folder._id === currentFolder!.folder);
    }

    if (path.length === 0) return props.type === 'design' ? 'Your designs' : 'Your campaigns';
    return (props.type === 'design' ? 'Your designs' : 'Your campaigns') + ' > ' + path.join(' > ');
  };

  const rebuildChoices = async () => {
    const allFolders = (await MrsApi.getFolders()) as Folder[];
    console.log('allFolders', allFolders);
    const choices = allFolders.map((folder) => ({
      name: buildPathToFolder(folder._id, allFolders),
      folderId: folder._id,
    }));

    // //prepend the "All" choice
    // choices.unshift({
    //     name: 'Your designs',
    //     folderId: ''
    // });

    setFolderChoices(choices);
  };
  const select = (folderId: string) => {
    if (folderId === ' ') {
      folderId = '';
    }
    const choice = folderChoices.find((choice) => choice.folderId === folderId);
    //setCurrentDropDownSelected(choice);
    if (folderId == '') {
      props.callback(undefined);
    } else {
      props.callback(folderId);
    }
  };

  useEffect(() => {
    rebuildChoices();
  }, [props.currentFolder]);

  return (
    <Select
      defaultValue={props.type === 'campaign' ? '' : props.design?.folder}
      onValueChange={(value) => {
        select(value);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue
          placeholder={
            !props.placeHolderText
              ? props.type === 'campaign'
                ? 'Select Campaign Folder'
                : 'Select Design Folder'
              : props.placeHolderText
          }
        />
      </SelectTrigger>
      <SelectContent>
        <SelectItem key="" value=" ">
          {props.type === 'campaign' ? 'Your Campaigns' : 'Your Designs'}
        </SelectItem>
        {folderChoices.map((choice) => (
          <SelectItem key={choice.folderId} value={choice.folderId}>
            {choice.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    //     <Dropdown>
    //     <Dropdown.Toggle variant="success" id="dropdown-basic">
    //         {currentDropDownSelected ? currentDropDownSelected.name : 'Your designs'}
    //     </Dropdown.Toggle>
    //
    //     <Dropdown.Menu>
    //         {folderChoices.map(choice => (
    //             <Dropdown.Item
    //                 key={choice.folderId}
    //                 onClick={() => select(choice.folderId)}>
    //                 {choice.name}
    //                 <RiArrowRightSLine />
    //             </Dropdown.Item>
    //         ))}
    //     </Dropdown.Menu>
    // </Dropdown>
  );
};
