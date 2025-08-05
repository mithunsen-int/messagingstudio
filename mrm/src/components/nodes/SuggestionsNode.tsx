import { Button as Btn, Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Position, useConnection, XYPosition } from '@xyflow/react';
import { useEffect, useState } from 'react';

import CustomLine from '@/components/CustomLine.tsx';
import ActionCard from '@/components/nodes/ActionCard.tsx';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.tsx';
import { Textarea } from '@/components/ui/textarea.tsx';
import { HandleWithHover } from '@/nodetypes/HandleWithHover.tsx';
import { baseTargetConnectedStyle, baseTargetStyle, Message, Suggestion } from '@/utils/types.tsx';
import { CopyIcon, Ellipsis, PlusIcon, Save } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Badge } from '../ui/badge';

const SuggestionsNode = (props) => {
  const { id, data, positionAbsoluteX, positionAbsoluteY } = props;
  const position: XYPosition = { x: positionAbsoluteX, y: positionAbsoluteY };
  const [message, setMessage] = useState<Message>(data.message);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>(
    data?.message?.rich_message?.suggestions || [],
  ); // State to manage additional cards

  const connection = useConnection();
  const isTarget = connection.inProgress && connection.fromNode.id !== id;

  let counter = -1;

  useEffect(() => {
    //console.log("useEffect - suggestion", suggestion);
    if (!message) {
      return;
    }
    setSaving(true);
    const timer = setTimeout(() => {
      if (data) {
        if (message && message.flow) {
          data.addMessage(message, position);
        }
        data.updateNode(id, message, position);
        setSaving(false);
      }
    }, 2000);

    return () => clearTimeout(timer); // Cleanup to prevent multiple requests
  }, [message]);

  useEffect(() => {
    //console.log("useEffect - data?.message", data?.message);
    setSuggestions(data?.message?.rich_message?.suggestions || []);
  }, [data?.message]);

  const handleMessage = (e) => {
    setMessage((prev) => ({
      ...prev,
      text: e.target.value,
    }));
  };

  const duplicateNodeHandler = () => {
    data.duplicateNode(id);
  };

  const handleSuggestion = (suggestion: Suggestion, index: number = 0, cardIndex: number = 0) => {
    if (suggestion) {
      setMessage((prevMessage) => {
        if (!prevMessage || !prevMessage.rich_message.suggestions) {
          console.log('returning');
          return prevMessage;
        }

        // Clone the suggestions array
        const newSuggestions = [...prevMessage.rich_message.suggestions];

        // Ensure the suggestion object at the index exists
        if (!newSuggestions[index]) {
          newSuggestions[index] = {} as Suggestion;
        }

        // Update the suggestion text
        newSuggestions[index] = suggestion as Suggestion;

        // Return the new state with the updated suggestions array
        return {
          ...prevMessage,
          rich_message: {
            ...prevMessage.rich_message,
            suggestions: newSuggestions,
          },
        };
      });
    } else {
      console.log('else', suggestion);
      removeSuggestion(index);
    }
  };

  const removeSuggestion = (index: number) => {
    const suggestion = suggestions[index];
    console.log('removeSuggestion', suggestions, message);
    setMessage((prevMessage) => ({
      ...prevMessage,
      rich_message: {
        ...prevMessage.rich_message,
        suggestions: prevMessage.rich_message.suggestions.filter((_, i) => i !== index),
      },
    }));
    setSuggestions((prevSuggestions) => prevSuggestions.filter((_, i) => i !== index));

    if (suggestion.edge_id) {
      console.log('delete edge', suggestion.edge_id);
      data.deleteEdge(suggestion.edge_id);
    }
  };

  const addSuggestion = (suggestion) => {
    setSuggestions([...suggestions, suggestion]);
    handleSuggestion(suggestion, suggestions.length);
  };

  const deleteNodeHandler = () => {
    console.log('delete');
    data.deleteNode(id);
  };

  /**
   * Renders an invisible target handle for the node.
   * This handle is used for drop-anywhere connections.
   * @returns JSX.Element
   */
  const invisibleTargetHandleRenderer = () => {
    const cstyle = {
      width: '100%',
      height: '100%',
      left: 0,
      top: 0,
      opacity: 0, // invisible but active
      pointerEvents: 'all',
      position: 'absolute',
      zIndex: 1,
    };

    return (
      <>
        {isTarget ? (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <HandleWithHover
              type="target"
              position={Position.Top}
              id={`target-1`}
              cstyle={cstyle as React.CSSProperties}
              isConnectable={true} // Ensure this is passed
              tooltip="Target Connection"
            />
          </div>
        ) : null}
      </>
    );
  };

  return (
    <>
      {invisibleTargetHandleRenderer()}

      <HandleWithHover
        type="target"
        position={Position.Top}
        id={`target-1`}
        cstyle={
          data.edges.filter((x) => x.target === id)[0] ? baseTargetConnectedStyle : baseTargetStyle
        }
        isConnectable={true} // Ensure this is passed
        tooltip="Target Connection"
      />

      <HandleWithHover
        type="source"
        position={Position.Left}
        id="text_0"
        cstyle={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: '1px solid black',
          background: 'black',
          left: -9,
          top: 140,
          opacity:
            data.edges.some((x) => x.source === id && x.sourceHandle === 'text_0') ||
            (!data.edges.some((x) => x.source === id && x.sourceHandle === 'text_1') &&
              !data.edges.some((x) => x.source === id && x.sourceHandle === 'text_0'))
              ? 1
              : 0, // Optional visual cue
          pointerEvents: data.edges.some((x) => x.source === id && x.sourceHandle === 'text_0')
            ? 'auto'
            : 'none', // Prevents interaction if you want
        }}
        tooltip="Text FollowUp"
      />

      <HandleWithHover
        type="source"
        position={Position.Right}
        id="text_1"
        cstyle={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          border: '1px solid black',
          background: 'black',
          right: -9,
          top: 140,
          opacity:
            data.edges.some((x) => x.source === id && x.sourceHandle === 'text_1') ||
            (!data.edges.some((x) => x.source === id && x.sourceHandle === 'text_1') &&
              !data.edges.some((x) => x.source === id && x.sourceHandle === 'text_0'))
              ? 1
              : 0, // Optional visual cue
          pointerEvents: data.edges.some((x) => x.source === id && x.sourceHandle === 'text_1')
            ? 'auto'
            : 'none', // Prevents interaction if you want
        }}
        tooltip="Text FollowUp"
      />
      <Card className="shadow-none border-none">
        <Card className="shadow-none border-none w-[350px] h-60 rounded-b-none pr-0">
          <div className="pt-4 pb-4">
            <CardHeader>
              <CardTitle className="text-left text-black text-sm font-medium font-['Inter'] leading-tight">
                <div className="grid grid-flow-row grid-cols-[32px_58px_138px_40px_40px]  pt-0 ">
                  <div className="row-start-1 col-start-1">
                    <div data-svg-wrapper>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M14 0.7V3.5C14 3.68565 13.9263 3.8637 13.795 3.99497C13.6637 4.12625 13.4857 4.2 13.3 4.2C13.1143 4.2 12.9363 4.12625 12.805 3.99497C12.6737 3.8637 12.6 3.68565 12.6 3.5V1.4H7.7V12.6H9.8C9.98565 12.6 10.1637 12.6737 10.295 12.805C10.4263 12.9363 10.5 13.1143 10.5 13.3C10.5 13.4857 10.4263 13.6637 10.295 13.795C10.1637 13.9263 9.98565 14 9.8 14H4.2C4.01435 14 3.8363 13.9263 3.70503 13.795C3.57375 13.6637 3.5 13.4857 3.5 13.3C3.5 13.1143 3.57375 12.9363 3.70503 12.805C3.8363 12.6737 4.01435 12.6 4.2 12.6H6.3V1.4H1.4V3.5C1.4 3.68565 1.32625 3.8637 1.19497 3.99497C1.0637 4.12625 0.885652 4.2 0.7 4.2C0.514348 4.2 0.336301 4.12625 0.205025 3.99497C0.0737499 3.8637 0 3.68565 0 3.5V0.7C0 0.514348 0.0737499 0.336301 0.205025 0.205025C0.336301 0.0737499 0.514348 0 0.7 0H13.3C13.4857 0 13.6637 0.0737499 13.795 0.205025C13.9263 0.336301 14 0.514348 14 0.7Z"
                          fill="black"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="row-start-1 col-start-2">
                    {' '}
                    <span>Bot says</span>
                  </div>
                  <div className="row-start-1 col-start-3">
                    {props?.firstFlow === id ? (
                      <Badge className="rounded-full">Flow Start</Badge>
                    ) : null}
                  </div>
                  <div className="row-start-1  col-start-4 end-0"></div>
                  <div className="row-start-1  col-start-5 end-0">
                    {/*<Ellipsis className="w-50" onClick={deleteNodeHandler}/>*/}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Ellipsis className="w-5 h-5 relative overflow-hidden text-gray-400" />
                      </DialogTrigger>

                      <DialogContent className="gap-3 p-3 w-[384px]">
                        <DialogHeader>
                          <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                            Edit Step
                          </DialogTitle>
                          <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                            Want to delete or duplicate this step? Here you can. Caution though...
                            this is irreversible
                          </DialogDescription>
                        </DialogHeader>
                        <CustomLine />

                        <DialogClose asChild>
                          <div className="flex flex-col space-y-2">
                            <Btn
                              type="submit"
                              variant="default"
                              size="sm"
                              className="text-white text-sm font-medium  leading-normal py-[20px]"
                              onClick={duplicateNodeHandler}
                            >
                              <CopyIcon /> Duplicate Step
                            </Btn>
                            <Btn
                              type="submit"
                              variant="destructive"
                              size="sm"
                              className="text-white text-sm font-medium  leading-normal py-[20px]"
                              onClick={deleteNodeHandler}
                            >
                              <Save /> Delete Step
                            </Btn>
                          </div>
                        </DialogClose>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form>
                <div className="flex items-center space-x-2">
                  <div className="flex-1">
                    <Textarea
                      rows={4}
                      className=" text-sm font-normal leading-tight"
                      id="TextCardBotSays"
                      placeholder="Bot says something"
                      value={message?.text}
                      onChange={handleMessage}
                    />
                  </div>
                </div>
              </form>
            </CardContent>
          </div>
        </Card>

        {suggestions.map((suggestion, index) => {
          counter++;
          return (
            <ActionCard
              key={index}
              suggestion={suggestion}
              handleSuggestion={handleSuggestion}
              suggestionsIndex={index}
              cardIndex={0}
              edgeHandler={{ label: `suggestion_${suggestion.id}`, counter: counter }}
              edges={data.edges}
            />
          );
        })}

        <CardFooter className="pb-0 pt-0 pl-0 pr-0">
          <Button
            variant="secondary"
            className="w-[350px] h-10 bg-zinc-100 rounded-t-none rounded-bl-[10px] rounded-br-[10px] border border-zinc-300 bg-zinc-100 text-gray-500 text-sm font-medium font-['Inter'] leading-tight"
            onClick={() =>
              addSuggestion({ id: uuidv4(), type: 'default', text: '', type_meta: {} })
            }
          >
            <PlusIcon />
            Add action
          </Button>
        </CardFooter>
      </Card>
    </>
  );
};

export default SuggestionsNode;
