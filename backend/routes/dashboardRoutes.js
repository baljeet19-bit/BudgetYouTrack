const express = require("express");

const { jwtAuthMiddleware } = require("../middleware/authMiddleware");

const {
  getSummary,
  getRecentTransactions,
  getCategorySpending,
  getExpenseOverview,
} = require("../controllers/dashboardController");

/**
 * @openapi
 * /api/dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get dashboard totals
 *     responses:
 *       '200':
 *         description: Total income, expenses and balance
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/dashboard/recent-transactions:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get recent transactions
 *     responses:
 *       '200':
 *         description: Up to five transactions ordered newest first
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/dashboard/category-spending:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get spending by category
 *     responses:
 *       '200':
 *         description: Expense totals by category ordered highest first
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/dashboard/expense-overview:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get a six-month overview
 *     responses:
 *       '200':
 *         description: Monthly income and expense totals
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 */
const router = express.Router();

// Protect all dashboard routes
router.use(jwtAuthMiddleware);

router.get("/summary", getSummary);

router.get("/recent-transactions", getRecentTransactions);

router.get("/category-spending", getCategorySpending);

router.get("/expense-overview", getExpenseOverview);

module.exports = router;
