import { XYPosition } from '@xyflow/react';
import {
  CalendarDaysIcon,
  GlobeIcon,
  MapPinIcon,
  MessageSquareReply,
  PhoneIcon,
} from 'lucide-react';

export type User = {
  _id: string;
  email: string;
  first_name: string;
  last_name: string | undefined;
  clientId: string;
  username: string;
  phone?: string;
  newsletterBool?: boolean;
  mobileMarketingBool?: boolean;
};

export type MrsApiUser = {
  _id: string;
  username: string;
  firstName?: string;
  clientId: string;
};

export type Design = {
  _id: string;
  name: string;
  created_at: string;
  updated_at: string;
  platform: string;
  flows: string[];
  edges: string[];
  bot_profile_picture: string;
  bot_name: string;
  bot_description: string;
  first_flow: string;
  folder: string;
  metadata: Record<string, string> | {};
};

export type Folder = {
  _id: string;
  name: string;
  deleted?: boolean;
  folder?: string;
  user?: string;
  created_at?: Date;
  updated_at?: Date;
};

export type UploadedImage = {
  _id: string;
  url: string;
  created_at: Date;
  size: number;
  content_type: string;
  user: string;
};

export type Flow = {
  _id: string;
  name: string;
  position_x: number;
  position_y: number;
  messages: string[];
  type?: string;
  //design: string;
};

export type BEdge = {
  _id: string;
  source: string;
  target: string;
  design: string;
  type: string;
  label: string;
  sourceHandle: string;
};

export type Message = {
  _id?: string;
  flow?: string;
  text?: string;
  type?: string;
  rich_message?: RichMessage; //see rich message type below
  created_at?: string;
  updated_at?: string;
  from_bot?: boolean;
  metadata?: Record<string, string> | {};
};

export type RichMessage = {
  cards?: CarouselCard[];
  suggestions?: Suggestion[];
  image?: UploadedImage; //the url of the image in the media type
};

export type Suggestion = {
  id?: string;
  text?: string; //the text of the choice
  payload?: string; //the payload of the choice. should be computed automatically
  target_flow?: string; //the flow to go to when the choice is selected
  edge_id?: string; //the edge to go to when the choice is selected
  type?: string | 'default'; //the type of the choice. default is the normal one; it can then be an action such as browser, location, dial
  type_meta?: Record<string, string> | {}; //the metadata of the type. for example, if the type is browser, it will have a url property
  position?: XYPosition;
};

export type CarouselCard = {
  title?: string;
  image?: UploadedImage;
  thumbnail?: UploadedImage;
  description?: string;
  height?: string | 'MEDIUM_HEIGHT'; //SHORT_HEIGHT, MEDIUM_HEIGHT, TALL_HEIGHT
  width?: string | 'MEDIUM_WIDTH'; //SMALL_WIDTH, MEDIUM_WIDTH
  orientation?: string | 'VERTICAL'; //HORIZONTAL, VERTICAL
  suggestions?: Suggestion[];
};

export type Change = {
  //currently only used to show confirmation toasts in the changehistory component. It can be extended in the future to incorporate all of the data of a change and allow for rollbacks (undo/redo)
  type: string;
  message: string;
  visible: boolean;
};

export type VideoExport = {
  //currently only used to show confirmation toasts in the changehistory component. It can be extended in the future to incorporate all of the data of a change and allow for rollbacks (undo/redo)
  _id: string;
  status: string;
  url: string;
  created_at: Date;
  completed_at: Date;
};

export type MetadataField = {
  type: string;
  mandatory: boolean;
  name: string;
};

export type CardType = {
  type: 'text' | 'card' | 'carousel';
  origin: 'bot' | 'user';
};

export const ActionDropDownMenu = [
  { name: 'Suggestions', actionName: 'text', icon: <MessageSquareReply className="w-4 h-4" /> },
  { name: 'Browser', actionName: 'urlAction', icon: <GlobeIcon className="w-4 h-4" /> },
  { name: 'Dial', actionName: 'dialerAction', icon: <PhoneIcon className="w-4 h-4" /> },
  { name: 'Location', actionName: 'mapAction', icon: <MapPinIcon className="w-4 h-4" /> },
  {
    name: 'Calendar',
    actionName: 'calendarAction',
    icon: <CalendarDaysIcon className="w-4 h-4" />,
  },
];

export type NodeObj = {
  id: string;
  position: XYPosition;
  type: string;
  data: NodeData;
};

export type NodeData = {
  id?: string;
  label: string;
  designMetadata: Record<string, string> | {};
  rich_message: RichMessage;
  handleCount: number;
  message: Message;
};

export const baseTargetStyle = {
  width: 18,
  height: 18,
  borderRadius: '50%',
  border: '1px solid black',
  background: 'white',
  top: -9,
  left: 172,
};
export const baseTargetConnectedStyle = {
  width: 18,
  height: 18,
  borderRadius: '50%',
  background: 'black', // inner fill
  boxShadow: '0 0 0 1px black', // outer border (final size = 12px)
  top: -9,
  left: 172,
};
export const baseSourceStyle = {
  width: 18,
  height: 18,
  borderRadius: '50%',
  border: '1px solid black',
  background: 'white',
  left: -9,
};

export const baseSourceRightConnectedStyle = {
  width: 10,
  height: 10,
  borderRadius: '50%',
  border: '1px solid black',
  background: 'black',
  left: -8,
};
export const baseSourceConnectedStyle = {
  width: 10,
  height: 10,
  borderRadius: '50%',
  border: '1px solid black',
  background: 'black',
  left: -5,
};

export interface CampaignAgent {
  _id?: string;
  newAgentId?: string;
  existingAgentId?: string;
  newAgent?: boolean;
}
