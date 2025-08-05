import express from "express";
import {
  createAudience,
  createAudienceFromFile,
  createAudienceFromPrevious,
  createManualAudience,
  deleteAudience,
  deleteMsisdnsFromAudience,
  getAllAudience,
  getAudienceById,
  getAudienceStatsByAudienceId,
  getMSISDNByAudienceId,
  getMSISDNCountByAudienceId,
  getMSISDNSearchByAudienceId,
} from "../controllers/audience.controller";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = express.Router();

router.use(authMiddleware);

// GET /campaign/audience - List all audience groups
router.get("/", getAllAudience);

// POST /campaign/audience - Create a new audience with phone numbers
router.post("/", createAudience);

// GET /campaign/audience/:id - Get a specific audience by ID
router.get("/:id", getAudienceById);

// GET /campaign/audience/:id/msisdns - Get all MSISDNs for a specific audience
router.get("/:id/msisdns", getMSISDNByAudienceId);

// DELETE /campaign/audience/msisdns - Delete MSISDNs from an audience
router.delete("/msisdns", deleteMsisdnsFromAudience);

// DELETE /campaign/audience/:id - Delete a specific audience by ID
router.delete("/:id", deleteAudience);

// POST /campaign/audience/csv - Create a new audience from a CSV file
router.post("/upload-file", createAudienceFromFile);
router.post("/manual-upload", createManualAudience);
router.post("/previous-list", createAudienceFromPrevious);

// Audiance MSISDNs count

router.get("/:id/msisdns/count", getMSISDNCountByAudienceId);

// Audiance stats by ID
router.get("/:id/stats", getAudienceStatsByAudienceId);

// Audiance MSISDN search with matching
router.get("/:id/msisdns/search", getMSISDNSearchByAudienceId);

export default router;
