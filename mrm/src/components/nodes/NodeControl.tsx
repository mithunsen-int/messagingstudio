import {Button} from "@/components/ui/button.tsx";
import {PlusIcon} from "lucide-react";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import React, {useState} from "react";


const NodeControl = ({ addNode})=>{
    const [cardType, setCardType] = useState("suggestions");

    const handleNodeType = (value)=>{
            setCardType(value)
    }

    return (
        <div className="w-[305px] m-auto block bg-white border-1 border-solid">
            <Button type="submit" variant="default" onClick={()=>addNode(cardType)}
                    size="sm"
                    className="text-white text-sm font-medium  leading-normal py-[18px] w-full rounded-b-none">
                <PlusIcon/> Add to flow</Button>
            <Tabs key="tab-1" defaultValue="suggestions">
                <TabsList className="grid w-full grid-cols-3 p-0">
                    <TabsTrigger onClick={() => handleNodeType("suggestions")} value="suggestions"
                                 className="h-8 px-3 py-1.5 text-black text-sm font-medium font-['Inter'] leading-tight"
                    >Text</TabsTrigger>
                    <TabsTrigger onClick={() => handleNodeType("rich_card")} value="rich_card"
                                 className="h-8 px-3 py-1.5 text-black text-sm font-medium font-['Inter'] leading-tight"
                    >Rich</TabsTrigger>
                    <TabsTrigger onClick={() => handleNodeType("carousel")} value="carousel"
                                 className="h-8 px-3 py-1.5 text-black text-sm font-medium font-['Inter'] leading-tight"
                    >Carousel</TabsTrigger>

                </TabsList>
                <TabsContent value="suggestions" className="m-0">
                    <Tabs key="tab-1-1" defaultValue="botSaysNode" className="m-0">
                        <TabsList className="grid w-full grid-cols-2 m-0 p-0 h-7">
                            <TabsTrigger onClick={() => handleNodeType("suggestions")} value="botSaysNode">
                                Bot says</TabsTrigger>
                            <TabsTrigger onClick={() => handleNodeType("usernode")}
                                         value="usernode">
                                User says</TabsTrigger>
                        </TabsList>
                        <TabsContent value="botSaysNode" className="m-0">
                        </TabsContent>
                        <TabsContent value="usernode" className="m-0">
                        </TabsContent>
                    </Tabs>
                </TabsContent>
                <TabsContent value="rich_card" className="m-0">
                    <Tabs key="tab-2-1" defaultValue="botSaysNode" className="m-0">
                        <TabsList className="grid w-full grid-cols-2 m-0 p-0 h-7">
                            <TabsTrigger value="botSaysNode" disabled>Bot says</TabsTrigger>
                            <TabsTrigger value="usernode" disabled>User says</TabsTrigger>
                        </TabsList>
                        <TabsContent value="botSaysNode" className="m-0">
                        </TabsContent>
                        <TabsContent value="usernode" className="m-0">
                        </TabsContent>
                    </Tabs>
                </TabsContent>
                <TabsContent value="carousel" className="m-0">
                    <Tabs key="tab-3-1" defaultValue="botSaysNode" className="m-0">
                        <TabsList className="grid w-full grid-cols-2 m-0 p-0 h-7">
                            <TabsTrigger value="botSaysNode" disabled>Bot says</TabsTrigger>
                            <TabsTrigger value="usernode" disabled>User says</TabsTrigger>
                        </TabsList>
                        <TabsContent value="botSaysNode" className="m-0">
                        </TabsContent>
                        <TabsContent value="usernode" className="m-0">
                        </TabsContent>
                    </Tabs>
                </TabsContent>


            </Tabs>
        </div>
    )
}

export default NodeControl;
