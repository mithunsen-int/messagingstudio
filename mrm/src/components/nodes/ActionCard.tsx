import CustomLine from '@/components/CustomLine.tsx';
import BrowserActionCard from '@/components/nodes/BrowserActionCard.tsx';
import CalendarActionCard from '@/components/nodes/CalendarActionCard.tsx';
import ChipsActionCard from '@/components/nodes/ChipsActionCard.tsx';
import DialActionCard from '@/components/nodes/DialActionCard.tsx';
import LocationActionCard from '@/components/nodes/LocationActionCard.tsx';
import { Button as Btn } from '@/components/ui/button.tsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.tsx';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.tsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.tsx';
import { Separator } from '@/components/ui/separator.tsx';
import { HandleWithHover } from '@/nodetypes/HandleWithHover.tsx';
import { ActionDropDownMenu, Suggestion } from '@/utils/types.tsx';
import { Position, XYPosition } from '@xyflow/react';
import { Ellipsis, Trash2Icon } from 'lucide-react';
import { useRef, useState } from 'react';

const ActionCard = ({
  suggestion,
  handleSuggestion,
  suggestionsIndex,
  cardIndex,
  edgeHandler,
  edges,
}) => {
  const cardRef = useRef(null);
  const [selectedAction, setSelectedActions] = useState(
    //fix for existing flows
    suggestion?.type && suggestion.type != 'default' ? suggestion.type : 'text',
  );

  // State to manage additional cards
  const [actionCardSuggestion, setActionCardSuggestion] = useState<Suggestion>(suggestion); // State to manage additional cards
  const [position, setPosition] = useState<XYPosition>({ x: 0, y: 0 }); // State to manage additional cards
  const isConnectable = true;

  const handleSelect = (e) => {
    setSelectedActions(e);
    if (e != selectedAction) {
      setActionCardSuggestion({ id: suggestion.id, type: selectedAction, text: '', type_meta: {} });
    }
  };

  return (
    <>
      {/*<Handle id={action?.id+"_target3"} key={action?.id+"_target3"} type="target" position={Position.Right} className=" w-2 h-2 bg-blue-500"/>*/}
      {/*<Handle id={action?.id+"_source3"} key={action?.id+"_source3"} type="source" position={Position.Left} className=" w-2 h-2 bg-blue-500"/>*/}
      <div className="relative">
        {suggestion && suggestion.id && (
          <>
            <HandleWithHover
              key={edgeHandler.label + '_left'}
              type="source"
              position={Position.Left}
              id={edgeHandler.label + '_left'}
              cstyle={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                border: '1px solid black',
                background: 'black',
                left: -9,
                top: 90,
                opacity:
                  edges.some((x) => x.sourceHandle === edgeHandler.label + '_left') ||
                  (!edges.some((x) => x.sourceHandle === edgeHandler.label + '_left') &&
                    !edges.some((x) => x.sourceHandle === edgeHandler.label + '_right'))
                    ? 1
                    : 0, // Optional visual cue
                pointerEvents: edges.some((x) => x.sourceHandle === edgeHandler.label + '_left')
                  ? 'auto'
                  : 'none', // Prevents interaction if you want
              }}
              isConnectable={true} // Ensure this is passed
              tooltip="Action FollowUp"
            />

            <HandleWithHover
              key={edgeHandler.label + '_right'}
              type="source"
              position={Position.Right}
              id={edgeHandler.label + '_right'}
              cstyle={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                border: '1px solid black',
                background: 'black',
                right: -9,
                top: 90,
                opacity:
                  edges.some((x) => x.sourceHandle === edgeHandler.label + '_right') ||
                  (!edges.some((x) => x.sourceHandle === edgeHandler.label + '_left') &&
                    !edges.some((x) => x.sourceHandle === edgeHandler.label + '_right'))
                    ? 1
                    : 0, // Optional visual cue
                pointerEvents: edges.some((x) => x.sourceHandle === edgeHandler.label + '_right')
                  ? 'auto'
                  : 'none', // Prevents interaction if you want
              }}
              isConnectable={true} // Ensure this is passed
              tooltip="Action FollowUp"
            />
          </>
        )}
      </div>
      <Card
        ref={cardRef}
        id={'actionCard-' + cardIndex + '-' + suggestionsIndex}
        className="w-[350px]  p-0 border-gray-300 rounded-b-none rounded-t-none border-dashed
            border-1 border-top-0"
      >
        <div className="pt-4 pb-4">
          <CardHeader className="grid grid-flow-row grid-cols-3  pt-0 items-end">
            <CardTitle className="text-left text-black text-sm font-medium font-['Inter'] leading-tight">
              <div className="flex items-center space-x-2">
                <div data-svg-wrapper>
                  <svg
                    width="20"
                    height="17"
                    viewBox="0 0 20 17"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1.57438 5.12445L18.08 0.0619535C18.3034 -0.00320534 18.5389 -0.0154922 18.7679 0.0260645C18.9968 0.0676211 19.213 0.161881 19.3993 0.301391C19.5855 0.4409 19.7367 0.621831 19.841 0.829875C19.9453 1.03792 19.9997 1.26737 20 1.50008V15.0001C20 15.3979 19.842 15.7794 19.5607 16.0607C19.2794 16.342 18.8978 16.5001 18.5 16.5001C18.3566 16.5001 18.2139 16.4796 18.0762 16.4391L10.25 14.0373V15.0001C10.25 15.3979 10.092 15.7794 9.81066 16.0607C9.52936 16.342 9.14782 16.5001 8.75 16.5001H5.75C5.35218 16.5001 4.97064 16.342 4.68934 16.0607C4.40804 15.7794 4.25 15.3979 4.25 15.0001V12.197L1.57438 11.3766C1.26471 11.2836 0.993134 11.0935 0.799694 10.8344C0.606256 10.5753 0.501196 10.2609 0.5 9.93758V6.56258C0.501396 6.2394 0.60655 5.92521 0.799974 5.6663C0.993397 5.40739 1.26486 5.21745 1.57438 5.12445ZM10.25 12.4688L18.5 15.0001V1.50008L10.25 4.03133V12.4688ZM5.75 15.0001H8.75V13.577L5.75 12.6563V15.0001ZM2 9.93758H2.01031L8.75 12.0076V4.49258L2.01031 6.55508H2V9.93008V9.93758Z"
                      fill="black"
                    />
                  </svg>
                </div>
                <span>Action</span>
              </div>
            </CardTitle>
            <div className="col-start-4">
              {/*<Dialog>*/}
              {/*    <DialogTrigger asChild>*/}

              {/*        <Ellipsis/>*/}

              {/*    </DialogTrigger>*/}
              {/*</Dialog>*/}
              <Dialog>
                <DialogTrigger asChild>
                  <Ellipsis className="w-5 h-5 relative overflow-hidden text-gray-400" />
                </DialogTrigger>

                <DialogContent className="gap-3 p-3 w-[384px]">
                  <DialogHeader>
                    <DialogTitle className="text-black text-base font-medium font-['Inter'] leading-none">
                      Edit Action
                    </DialogTitle>
                    <DialogDescription className="text-slate-400 text-sm font-normal font-['Inter'] leading-tight">
                      Want to delete this action? Here you can. Caution though... this is
                      irreversible
                    </DialogDescription>
                  </DialogHeader>
                  <CustomLine />

                  <DialogClose asChild>
                    <div className="flex flex-col space-y-2">
                      <Btn
                        type="submit"
                        variant="destructive"
                        size="sm"
                        className="text-white text-sm font-medium  leading-normal py-[20px]"
                        onClick={() => handleSuggestion(null, suggestionsIndex, cardIndex)}
                      >
                        <Trash2Icon /> Delete Action
                      </Btn>
                    </div>
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent>
            <Select value={selectedAction} onValueChange={handleSelect}>
              <SelectTrigger className="w-full border border-gray-300 rounded-md">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                {ActionDropDownMenu.map((item, index) => (
                  <SelectItem key={index} value={item.actionName}>
                    <div className="flex items-center space-x-2">
                      {item.icon}
                      <span>{item.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedAction && <Separator className="mt-3 mb-3" />}
            {(selectedAction == 'text' || selectedAction == 'default') && (
              <ChipsActionCard
                key="ChipsActionCard"
                handleSuggestion={handleSuggestion}
                suggestionData={actionCardSuggestion}
                suggestionsIndex={suggestionsIndex}
                cardIndex={cardIndex}
              />
            )}
            {selectedAction == 'urlAction' && (
              <BrowserActionCard
                key="BrowserActionCard"
                handleSuggestion={handleSuggestion}
                suggestionData={actionCardSuggestion}
                suggestionsIndex={suggestionsIndex}
                cardIndex={cardIndex}
              />
            )}
            {selectedAction == 'dialerAction' && (
              <DialActionCard
                key="DialActionCard"
                handleSuggestion={handleSuggestion}
                suggestionData={actionCardSuggestion}
                suggestionsIndex={suggestionsIndex}
                cardIndex={cardIndex}
              />
            )}
            {selectedAction == 'mapAction' && (
              <LocationActionCard
                key="LocationActionCard"
                handleSuggestion={handleSuggestion}
                suggestionData={actionCardSuggestion}
                suggestionsIndex={suggestionsIndex}
                cardIndex={cardIndex}
              />
            )}
            {selectedAction == 'calendarAction' && (
              <CalendarActionCard
                key="CalendarActionCard"
                handleSuggestion={handleSuggestion}
                suggestionData={actionCardSuggestion}
                suggestionsIndex={suggestionsIndex}
                cardIndex={cardIndex}
              />
            )}
          </CardContent>
        </div>
      </Card>
    </>
  );
};

export default ActionCard;
