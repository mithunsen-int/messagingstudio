import React, {useEffect, useState} from "react";
import {
    Card,
    CardContent, CardHeader, CardTitle,
} from "@/components/ui/card"
import {Textarea} from "@/components/ui/textarea.tsx";

import {Message} from "@/utils/types.tsx";
import {Handle, Position, XYPosition} from "@xyflow/react";
import {CopyIcon, Ellipsis, Save, TypeIcon} from "lucide-react";
import {HandleWithHover} from "@/nodetypes/HandleWithHover.tsx";
import {Input} from "@/components/ui/input.tsx";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog.tsx";
import CustomLine from "@/components/CustomLine.tsx";
import {Button as Btn} from "@/components/ui/button.tsx";


const UserNode = (props) => {
    const {id,type,data,positionAbsoluteX,positionAbsoluteY} = props

    const [message,setMessage] = useState<Message>(data.message);
    const [saving, setSaving] = useState(false);
    const position:XYPosition = {x:positionAbsoluteX,y:positionAbsoluteY};

    useEffect(() => {
        if (!message || message===data.message) return;

        setSaving(true);
        const timer = setTimeout(() => {
            if (message && message.flow){
                data.addMessage(message,position)
            }
            data.updateNode(id,message,position)
            setSaving(false);

        }, 2000);

        return () => clearTimeout(timer); // Cleanup to prevent multiple requests
    }, [message]);


    const    handleMessage   = (e) => {
        setMessage(((prev) => ({
            ...prev,
            type:type,
            from_bot:false,
        })))
        if (e && e.target && e.target.id=="TextCardUserSays") {
            setMessage(((prev) => ({
                ...prev,
                text: e.target.value,
            })))
        }
        if (e && e.target && e.target.id=="userActionVariable"){
            setMessage(((prev) => ({
                ...prev,
                metadata: {"text_with_variables": e.target.value},
            })))
        }
    }
    const duplicateNodeHandler = ()=>{
        data.duplicateNode(id)
    }
    const deleteNodeHandler = ()=>{
        console.log("delete text node")
        data.deleteNode(id)
    }


    return (
        <>
            <Handle
                type="target"
                position={Position.Top}
                id={`target-1`}
                style={{ top: -8 }}
                className="!w-5 !h-5 !bg-gray-500 "
                isConnectable={true} // Ensure this is passed
            />
            <HandleWithHover
                type="source"
                position={Position.Left}
                id="user_0"
                cstyle={{ left: -8 }}
                className="!w-5 !h-5 !bg-gray-500"
                tooltip='Text follow up'
            />

            <Card id={data?.id} className="shadow-none border-none">
                <Card id={data.id}   className="shadow-none border-1 border-blue-600 w-[350px] h-90  pr-0">
                    <div className="pt-4 pb-4">
                        <CardHeader  >
                            <CardTitle  className="text-left text-blue-600 text-sm font-medium font-['Inter'] leading-tight">
                                <div className="grid grid-flow-row grid-cols-[32px_63px_135px_40px_40px]  pt-0 ">
                                    <div className="row-start-1 col-start-1">
                                        <TypeIcon className="text-blue-600"/>
                                    </div>
                                    <div className="row-start-1 col-start-2 content-center"> <span>User says</span></div>
                                    <div className="row-start-1 col-start-3"></div>
                                    <div className="row-start-1  col-start-4 end-0">
                                    </div>
                                    <div className="row-start-1  col-start-5 end-0">
                                        {/*<Ellipsis onClick={deleteNodeHandler}/>*/}

                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Ellipsis className="w-5 h-5 relative overflow-hidden text-blue-600"/>
                                            </DialogTrigger>

                                            <DialogContent className="gap-3 p-3 w-[384px]" >
                                                <DialogHeader>
                                                    <DialogTitle
                                                        className="text-black text-base font-medium font-['Inter'] leading-none">
                                                        Edit Step
                                                    </DialogTitle>
                                                    <DialogDescription
                                                        className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                                                        Want to delete or duplicate this step? Here you can. Caution though... this is irreversible
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <CustomLine/>

                                                <DialogClose asChild>
                                                    <div className="flex flex-col space-y-2">
                                                        <Btn type="submit" variant="default" size="sm"
                                                             className="text-white text-sm font-medium  leading-normal py-[20px]"
                                                             onClick={duplicateNodeHandler}>
                                                            <CopyIcon/> Duplicate Step
                                                        </Btn>
                                                        <Btn type="submit" variant="destructive" size="sm"
                                                             className="text-white text-sm font-medium  leading-normal py-[20px]"
                                                             onClick={deleteNodeHandler}>
                                                            <Save/> Delete Step
                                                        </Btn>
                                                    </div>
                                                </DialogClose>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </div>


                            </CardTitle>
                        </CardHeader>
                        <CardContent >

                            <div className="flex items-center space-x-2">
                                <div className="flex-1">
                                    <Textarea  rows={4}
                                               className=" text-sm font-normal leading-tight border-1 border-blue-600"
                                               id="TextCardUserSays"
                                               defaultValue={data.message?.text}
                                               placeholder="User says something"
                                               onChange={handleMessage}
                                    />
                                </div>
                            </div>
                            <div className="text-left text-blue-600 text-sm font-medium leading-tight pt-3 pb-1.5">
                                Capture user response to variable*
                            </div>
                            <Input
                                className="border-1 border-blue-600 text-sm font-normal w-full leading-tight"
                                id="userActionVariable"
                                placeholder="Name of the variable"
                                value={(message && message.metadata && message.metadata["text_with_variables"]) || ""}
                                onChange={handleMessage}
                            />

                        </CardContent>
                    </div>
                </Card>

            </Card>
        </>

    );
};

export default UserNode;
