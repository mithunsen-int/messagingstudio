import express from "express";
import {
  createRCSPricing,
  deleteRCSPricing,
  getAllRCSPricing,
  getAudienceCountriesCount,
  getRCSPricingById,
  updateRCSPricing,
} from "../controllers/rcsPricing.controller";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     RCSPricing:
 *       type: object
 *       required:
 *         - countryId
 *         - countryName
 *         - basic
 *         - singleRate
 *         - session
 *       properties:
 *         countryId:
 *           type: string
 *           description: Unique identifier for the country
 *         countryName:
 *           type: string
 *           description: Name of the country
 *         basic:
 *           type: number
 *           description: Basic pricing rate
 *         singleRate:
 *           type: number
 *           description: Single message rate
 *         session:
 *           type: number
 *           description: Session-based pricing rate
 */

/**
 * @swagger
 * /api/rcs-pricing:
 *   post:
 *     summary: Create a new RCS pricing
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RCSPricing'
 *     responses:
 *       201:
 *         description: RCS pricing created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RCSPricing'
 *       400:
 *         description: Invalid input or countryId already exists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post("/", authMiddleware, createRCSPricing);

/**
 * @swagger
 * /api/rcs-pricing:
 *   get:
 *     summary: Get all RCS pricing entries
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     responses:
 *       200:
 *         description: List of all RCS pricing entries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/RCSPricing'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/", authMiddleware, getAllRCSPricing);

/**
 * @swagger
 * /api/rcs-pricing/{id}:
 *   get:
 *     summary: Get RCS pricing by country ID
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Country ID
 *     responses:
 *       200:
 *         description: RCS pricing entry found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RCSPricing'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: RCS pricing not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", authMiddleware, getRCSPricingById);

/**
 * @swagger
 * /api/rcs-pricing/{id}:
 *   put:
 *     summary: Update RCS pricing by country ID
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Country ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RCSPricing'
 *     responses:
 *       200:
 *         description: RCS pricing updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RCSPricing'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: RCS pricing not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", authMiddleware, updateRCSPricing);

/**
 * @swagger
 * /api/rcs-pricing/{id}:
 *   delete:
 *     summary: Delete RCS pricing by country ID
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Country ID
 *     responses:
 *       200:
 *         description: RCS pricing deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: RCS pricing not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", authMiddleware, deleteRCSPricing);

/**
 * @swagger
 * /api/rcs-pricing/audience-country-count/{audience}:
 *   get:
 *     summary: Get count of countries for a specific audience
 *     tags: [RCS Pricing]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: audience
 *         required: true
 *         schema:
 *           type: string
 *         description: Audience identifier
 *     responses:
 *       200:
 *         description: Successfully retrieved country counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Country identifier
 *                   count:
 *                     type: number
 *                     description: Number of valid MSISDNs in the country
 *       400:
 *         description: Audience parameter is missing
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get(
  "/audience-country-count/:audience",
  authMiddleware,
  getAudienceCountriesCount
);

export default router;
