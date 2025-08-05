import { BaseEntity } from '../base';

export interface Agent {
    name: string;
    description: string;
    region: string;
    category: string;
    usecase: string;
    email: string;
    phone: string;
    hexUIColor: string;
    logo: string;
    heroImage: string;
}

export interface AgentRequest extends Partial<Agent> {}

export interface AgentResponse extends Agent, BaseEntity {}
