import { Router } from "express";
import { createBrand, updateBrand } from "../controllers/brandController";

const router = Router();

/**
 * @swagger
 * /brands:
 *   post:
 *     summary: Create a new brand
 *     tags: [Brands]
 *     security:
 *       - sessionAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - website
 *             properties:
 *               name:
 *                 type: string
 *                 description: The name of the brand
 *               description:
 *                 type: string
 *                 description: Description of the brand
 *               website:
 *                 type: string
 *                 description: Brand's website URL
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: Brand logo image file
 *               privacyPolicy:
 *                 type: string
 *                 description: URL to privacy policy
 *               termsOfService:
 *                 type: string
 *                 description: URL to terms of service
 *     responses:
 *       201:
 *         description: Brand created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   description: The brand ID
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 website:
 *                   type: string
 *                 logo:
 *                   type: string
 *                   description: Path to the uploaded logo
 *                 privacyPolicy:
 *                   type: string
 *                 termsOfService:
 *                   type: string
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/", createBrand);

/**
 * @swagger
 * /api/brands/{id}:
 *   put:
 *     summary: Update a brand by ID
 *     tags: [Brands]
 *     security:
 *       - sessionAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The brand ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - website
 *             properties:
 *               name:
 *                 type: string
 *                 description: The updated name of the brand
 *               description:
 *                 type: string
 *                 description: Updated description of the brand
 *               website:
 *                 type: string
 *                 description: Updated website URL
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: New brand logo image file
 *               privacyPolicy:
 *                 type: string
 *                 description: Updated URL to privacy policy
 *               termsOfService:
 *                 type: string
 *                 description: Updated URL to terms of service
 *     responses:
 *       200:
 *         description: Brand updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   description: The brand ID
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 website:
 *                   type: string
 *                 logo:
 *                   type: string
 *                   description: Path to the uploaded logo
 *                 privacyPolicy:
 *                   type: string
 *                 termsOfService:
 *                   type: string
 *       400:
 *         description: Invalid ID or missing required fields
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Brand not found
 *       500:
 *         description: Server error
 */
router.put("/:id", updateBrand);

export default router;
