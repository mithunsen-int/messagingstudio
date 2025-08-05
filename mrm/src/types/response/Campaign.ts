import { Agent } from './Agent';
import { Audience } from './Audience';
import { Design } from './Design';

export type Campaign = {
  _id: string;
  user: string;
  agent?: Agent;
  title: string;
  description: string;
  countries: string[];
  audience?: Audience;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  max_budget: number;
  status: 'draft' | 'scheduled' | 'running' | 'completed' | 'cancelled';
  created_at?: string;
  updated_at?: string;
  __v?: number;
  design?: Design;
};
