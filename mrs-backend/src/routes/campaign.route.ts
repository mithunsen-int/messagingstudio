import express from "express";
import {
  cancelCampaign,
  cloneCampaign,
  createCampaign,
  deleteCampaign,
  dispatchCampaign,
  duplicateCampaignTemplate,
  getAllCampaigns,
  getCampaignById,
  getCampaignDesigns,
  moveCampaignToFolder,
  tasksCampaign,
  testRCSCampaign,
  updateCampaign,
} from "../controllers/campaign.controller";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Campaign:
 *       type: object
 *       required:
 *         - title
 *         - agentId
 *       properties:
 *         title:
 *           type: string
 *           description: The title of the campaign
 *         description:
 *           type: string
 *           description: Campaign description
 *         countries:
 *           type: array
 *           items:
 *             type: string
 *           description: List of target countries
 *         agentId:
 *           type: string
 *           description: ID of the associated agent
 *         audienceId:
 *           type: string
 *           description: ID of the target audience
 *         designId:
 *           type: string
 *           description: ID of the campaign design
 *         start_date:
 *           type: string
 *           format: date
 *           description: Campaign start date
 *         end_date:
 *           type: string
 *           format: date
 *           description: Campaign end date
 *         start_time:
 *           type: string
 *           description: Daily campaign start time
 *         end_time:
 *           type: string
 *           description: Daily campaign end time
 *         max_budget:
 *           type: number
 *           description: Maximum campaign budget
 *         status:
 *           type: string
 *           enum: [draft, active, paused, completed, cancelled]
 *           description: Current campaign status
 */

/**
 * @swagger
 * /api/campaigns:
 *   post:
 *     summary: Create a new campaign
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Campaign'
 *     responses:
 *       201:
 *         description: Campaign created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Campaign'
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/", authMiddleware, createCampaign);

/**
 * @swagger
 * /api/campaigns/{id}:
 *   put:
 *     summary: Update an existing campaign
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Campaign ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Campaign'
 *     responses:
 *       200:
 *         description: Campaign updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Campaign'
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", authMiddleware, updateCampaign);

/**
 * @swagger
 * /api/campaigns:
 *   get:
 *     summary: Get all campaigns
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: List of all campaigns
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Campaign'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/", authMiddleware, getAllCampaigns);

router.get("/designs", authMiddleware, getCampaignDesigns);

/**
 * @swagger
 * /api/campaigns/{id}:
 *   get:
 *     summary: Get a specific campaign by ID
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Campaign ID
 *     responses:
 *       200:
 *         description: Campaign details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Campaign'
 *       400:
 *         description: Invalid campaign ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", authMiddleware, getCampaignById);

/**
 * @swagger
 * /api/campaigns/{id}:
 *   delete:
 *     summary: Delete a campaign
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Campaign ID
 *     responses:
 *       200:
 *         description: Campaign deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", authMiddleware, deleteCampaign);

/**
 * @swagger
 * /api/campaigns/launch:
 *   post:
 *     summary: Launch a campaign
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - campaignId
 *             properties:
 *               campaignId:
 *                 type: string
 *                 description: ID of the campaign to launch
 *     responses:
 *       200:
 *         description: Campaign launched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.post("/launch", authMiddleware, dispatchCampaign);

/**
 * @swagger
 * /api/campaigns/cancel:
 *   post:
 *     summary: Cancel a campaign
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - campaignId
 *             properties:
 *               campaignId:
 *                 type: string
 *                 description: ID of the campaign to cancel
 *     responses:
 *       200:
 *         description: Campaign cancelled successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.post("/cancel", authMiddleware, cancelCampaign);

/**
 * @swagger
 * /api/campaigns/tasks:
 *   post:
 *     summary: Get campaign tasks
 *     tags: [Campaigns]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - campaignId
 *             properties:
 *               campaignId:
 *                 type: string
 *                 description: ID of the campaign to get tasks for
 *     responses:
 *       200:
 *         description: Campaign tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   taskId:
 *                     type: string
 *                   status:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Campaign not found
 *       500:
 *         description: Internal server error
 */
router.post("/tasks", authMiddleware, tasksCampaign);

// Duplicate campaign template
router.post("/duplicate/:designId", authMiddleware, duplicateCampaignTemplate);

// clone a campaign
router.post("/clone/:id", authMiddleware, cloneCampaign);

// move campaign to a folder
router.post("/move/:id", authMiddleware, moveCampaignToFolder);

router.post("/test-rcs", authMiddleware, testRCSCampaign);

export default router;
