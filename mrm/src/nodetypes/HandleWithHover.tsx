import React from 'react';

import {Handle, HandleType, Position} from '@xyflow/react';
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip.tsx";
import {TooltipArrow} from "@radix-ui/react-tooltip";


interface HandleWithHoverProps {
    type?: HandleType;
    position?: Position;
    id: string;
    cstyle?: React.CSSProperties;
    className?: string;
    tooltip: string;
    isConnectable?: boolean;
    onConnect?: () => void;
}

export const HandleWithHover = (props: HandleWithHoverProps) => {

    return (
        <TooltipProvider delayDuration={200}>
            <Tooltip>
                <TooltipTrigger asChild className="">
                    <Handle
                        type={props.type ?? "source"}
                        position={props.position ?? Position.Bottom}
                        id={props.id}
                        style={props.cstyle ?? {left: 'inherit'}}
                        className={props.className ?? "default-handle"}
                        isConnectable={props.isConnectable || true}
                    />
                </TooltipTrigger>
                <TooltipContent
                    side={props.position ?? "bottom"}
                    sideOffset={8}
                    className="bg-gray-600 overflow-visible text-white text-md px-2 py-1 rounded-lg bg-opacity-80"
                >
                    {props.tooltip}
                    {/* Tooltip Arrow */}
                    <TooltipArrow className=" overflow-visible fill-gray-600  opacity-80  w-4 h-4 "></TooltipArrow>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>

    )
}
