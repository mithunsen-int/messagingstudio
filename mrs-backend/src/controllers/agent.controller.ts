import { Agent } from '../models/Agent';
import { Request, Response } from 'express';
import { ErrorResponse, CreateAgentRequestBody } from '../types/controllers.types';

export const getAllAgents = async (
	req: Request,
	res: Response
): Promise<Response> => {
	try {
		const agents = await Agent.find({user: req.user} , {user: 0, created_at: 0, updated_at: 0, __v: 0});
		return res.status(200).json(agents);
	} catch (error) {
		console.error('Error fetching agents:', error);
		return res.status(500).json({ message: 'Internal server error' } as ErrorResponse);
	}
}

export const createAgent = async (
	req: Request<unknown, unknown, CreateAgentRequestBody>,
	res: Response
): Promise<Response> => {
	try {
		const { agent_id } = req.body;
		
		if (!agent_id) {
			return res.status(400).json({ message: 'Agent ID is required' } as ErrorResponse);
		}
		
		// Check if agent already exists for this user
		const existingAgent = await Agent.findOne({ agent_id, user: req.user }, { user: 0, created_at: 0, updated_at: 0, __v: 0 });
		if (existingAgent) {
			return res.status(200).json(existingAgent);
		}
		

		// Create new agent
		const agent = new Agent({
			agent_id,
			user: req.user
		});
		
		const newAgent = await agent.save();
		const agentResponse = {
			_id: newAgent._id,
			agent_id: newAgent.agent_id
		}
		return res.status(201).json(agentResponse);
	} catch (error) {
		console.error('Error creating agent:', error);
		return res.status(500).json({ message: 'Internal server error' } as ErrorResponse);
	}
}

export const getAgentById = async (
	req: Request,
	res: Response
): Promise<Response> => {
	try {
		const { id } = req.params;
		
		if (!id) {
			return res.status(400).json({ message: 'Agent ID is required' } as ErrorResponse);
		}
		
		// Find agent by ID and ensure it belongs to the current user
		const agent = await Agent.findOne({ agent_id: id, user: req.user });
		
		if (!agent) {
			return res.status(404).json({ message: 'Agent not found' } as ErrorResponse);
		}
		
		return res.status(200).json(agent);
	} catch (error) {
		console.error('Error fetching agent:', error);
		return res.status(500).json({ message: 'Internal server error' } as ErrorResponse);
	}
}