const express = require("express");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");
const {
  getBudgets, createBudget, updateBudget, deleteBudget, validateBudget, handleBudgetError,
} = require("../controllers/budgetController");

/**
 * @openapi
 * /api/budgets:
 *   get:
 *     tags: [Budgets]
 *     summary: List monthly budgets
 *     parameters:
 *       - $ref: '#/components/parameters/Month'
 *     responses:
 *       '200':
 *         description: Budget limits with spent and remaining amounts
 *       '400': { description: 'Missing or invalid month' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *   post:
 *     tags: [Budgets]
 *     summary: Create a monthly budget
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Budget' }
 *     responses:
 *       '201':
 *         description: Created budget ID
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '409': { description: 'Budget already exists for this category and month' }
 * /api/budgets/{id}:
 *   put:
 *     tags: [Budgets]
 *     summary: Replace a budget
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Budget' }
 *     responses:
 *       '200':
 *         description: Updated budget ID
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 *       '409': { description: 'Budget already exists for this category and month' }
 *   delete:
 *     tags: [Budgets]
 *     summary: Delete a budget
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       '200':
 *         description: Budget deleted
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 */
const router = express.Router();
router.use(jwtAuthMiddleware);
router.get("/", getBudgets);
router.post("/", validateBudget, createBudget);
router.put("/:id", validateBudget, updateBudget);
router.delete("/:id", deleteBudget);
router.use(handleBudgetError);

module.exports = router;
