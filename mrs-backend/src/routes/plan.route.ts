import { planUsage } from "../controllers/plan.controller";
import express from "express";

const router = express.Router();

router.get("/usage", planUsage);

export default router;
