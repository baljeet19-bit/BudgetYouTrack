const express = require("express");

const { register, login, logout } = require("../controllers/authController");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register an account
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Registration' }
 *     responses:
 *       '201':
 *         description: Created user ID and email
 *       '400': { description: 'Invalid request body' }
 *       '409': { description: 'Email already registered' }
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Credentials' }
 *     responses:
 *       '200':
 *         description: Sets the session cookie and returns data.user and data.csrfToken
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Invalid credentials' }
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out
 *     responses:
 *       '200': { description: 'Authentication cookie cleared' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 */
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", jwtAuthMiddleware, logout);

module.exports = router;
