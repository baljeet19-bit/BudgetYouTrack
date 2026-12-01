const express = require("express");

const { jwtAuthMiddleware } = require("../middleware/authMiddleware");

const { getProfile } = require("../controllers/userController");

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     tags: [Users]
 *     summary: Get my profile
 *     responses:
 *       '200':
 *         description: User ID, name and email in data.user
 *       '401': { description: 'Missing, invalid or expired bearer token' }
 *       '404': { description: 'Resource not found' }
 */
const router = express.Router();

router.get("/me", jwtAuthMiddleware, getProfile);

module.exports = router;
