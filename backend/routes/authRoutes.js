const express = require("express");

const { register, login } = require("../controllers/authController");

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
 *         description: JWT in data.token and profile in data.user
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Invalid credentials' }
 */
const router = express.Router();

router.post("/register", register);
router.post("/login", login);

module.exports = router;
