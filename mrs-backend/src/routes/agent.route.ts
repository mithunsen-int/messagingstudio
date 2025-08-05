import express from 'express';
import { getAllAgents, createAgent, getAgentById } from '../controllers/agent.controller';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

// GET /campaign/agents - List all agents
router.get('/', authMiddleware, getAllAgents);

// POST /campaign/agents - Create a new agent
router.post('/', authMiddleware, createAgent);

// GET /campaign/agents/:id - Get a specific agent by ID
router.get('/:id', authMiddleware, getAgentById);

export default router;