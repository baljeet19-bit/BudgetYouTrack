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
 *         description: Profile in data.user and session CSRF token in data.csrfToken
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 */
const router = express.Router();

router.get("/me", jwtAuthMiddleware, getProfile);

module.exports = router;
