export type Design = {
  _id: string;
  name: string;
  platform: string;
  user?: string;
  flows: any[];
  edges: any[];
  bot_profile_picture?: string;
  bot_description?: string;
  bot_name?: string;
  deleted?: boolean;
  created_at?: string;
  metadata?: any[];
  __v?: number;
};
