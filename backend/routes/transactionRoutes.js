const express = require("express");

const { jwtAuthMiddleware } = require("../middleware/authMiddleware");

const {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transactionController");

/**
 * @openapi
 * /api/transactions:
 *   get:
 *     tags: [Transactions]
 *     summary: List my transactions
 *     responses:
 *       '200':
 *         description: Transactions ordered newest first
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *   post:
 *     tags: [Transactions]
 *     summary: Create a transaction
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Transaction' }
 *     responses:
 *       '201':
 *         description: Created transaction
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 * /api/transactions/{id}:
 *   get:
 *     tags: [Transactions]
 *     summary: Get a transaction
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       '200':
 *         description: Transaction details
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 *   put:
 *     tags: [Transactions]
 *     summary: Replace a transaction
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Transaction' }
 *     responses:
 *       '200':
 *         description: Updated transaction
 *       '400': { description: 'Invalid request body' }
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 *   delete:
 *     tags: [Transactions]
 *     summary: Delete a transaction
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       '200':
 *         description: Transaction deleted
 *       '401': { description: 'Missing, invalid or expired session cookie' }
 *       '404': { description: 'Resource not found' }
 */
const router = express.Router();


//Protect all tranction routes

router.use(jwtAuthMiddleware);

router.get('/', getTransactions);
router.get('/:id', getTransactionById);
router.post('/', createTransaction);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);


module.exports = router;