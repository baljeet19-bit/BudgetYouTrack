const express = require("express");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");
const { validateMonth, getMonthly, getCategoryWise, exportCsv } = require("../controllers/reportController");

/**
 * @openapi
 * /api/reports/monthly:
 *   get:
 *     tags: [Reports]
 *     summary: Get the monthly financial report
 *     parameters:
 *       - $ref: '#/components/parameters/Month'
 *     responses:
 *       '200':
 *         description: Income, expenses, net savings, transaction count and savings rate
 *       '400': { description: 'Missing or invalid month' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/reports/category-wise:
 *   get:
 *     tags: [Reports]
 *     summary: Get monthly expenses by category
 *     parameters:
 *       - $ref: '#/components/parameters/Month'
 *     responses:
 *       '200':
 *         description: Spending and expense transaction count by category
 *       '400': { description: 'Missing or invalid month' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/reports/export:
 *   get:
 *     tags: [Reports]
 *     summary: Download monthly transactions as CSV
 *     parameters:
 *       - $ref: '#/components/parameters/Month'
 *     responses:
 *       '200':
 *         description: CSV attachment with title, amount, type, category and date
 *         content:
 *           text/csv:
 *             schema: { type: string }
 *       '400': { description: 'Missing or invalid month' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 */
const router = express.Router();
router.use(jwtAuthMiddleware);
router.get("/monthly", validateMonth, getMonthly);
router.get("/category-wise", validateMonth, getCategoryWise);
router.get("/export", validateMonth, exportCsv);

module.exports = router;
