import { PlusCircle } from "lucide-react";
import { useState } from "react";

interface NewFolderDividerProps {
  onClick?: () => void;
}

export function NewFolderDivider({ onClick }: NewFolderDividerProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="flex items-center w-full my-4">
      <div className="flex-grow border-t border-dotted border-gray-300" />
      <div
        className="mx-2 flex items-center gap-2 text-black cursor-pointer select-none transition-all"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
      >
        
        <div className="font-medium text-sm ">
          {hovered ? (<div className="text-black flex font-inter text-xs font-medium leading-6"><PlusCircle className="w-5 h-5 mr-1" /> New Folder</div>) : <span className="text-[#D4D4D4] font-medium text-xs leading-6">Folders</span>}
        </div>
      </div>
      <div className="flex-grow border-t border-dotted border-gray-300" />
    </div>
  );
}
