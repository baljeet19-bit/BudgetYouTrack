const express = require("express");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");
const { getBackup, restoreBackup } = require("../controllers/backupController");

/**
 * @openapi
 * /api/backups:
 *   get:
 *     tags: [Backups]
 *     summary: Download my financial records as JSON
 *     responses:
 *       '200': { description: Account backup }
 *       '401': { description: Authentication required }
 *   post:
 *     tags: [Backups]
 *     summary: Merge a backup into my account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [version, categories, transactions, budgets]
 *             properties:
 *               version: { type: integer, enum: [1] }
 *               categories: { type: array, items: { type: object } }
 *               transactions: { type: array, items: { type: object } }
 *               budgets: { type: array, items: { type: object } }
 *     responses:
 *       '200': { description: Backup merged into the signed-in account }
 *       '400': { description: Invalid backup }
 *       '401': { description: Authentication required }
 *       '413': { description: Backup exceeds 10 MB }
 */
const router = express.Router();
router.get("/", jwtAuthMiddleware, getBackup);
router.post("/", jwtAuthMiddleware, express.json({ limit: "10mb" }), restoreBackup);

module.exports = router;
