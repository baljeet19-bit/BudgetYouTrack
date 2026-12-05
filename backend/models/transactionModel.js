const db = require("../config/db");
const { randomUUID } = require("node:crypto");

const selectTransactions = `
  SELECT
    t.id,
    t.title,
    t.amount,
    t.type,
    t.category_id AS categoryId,
    c.name AS category,
    DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS date
  FROM transactions t
  INNER JOIN categories c
    ON t.category_id = c.id
    AND t.user_id = c.user_id
`;

// Fetch all transactions
const getTransactions = async (userId) => {
  const [rows] = await db.execute(
    `${selectTransactions}
     WHERE t.user_id = ?
     ORDER BY t.transaction_date DESC, t.created_at DESC`,
    [userId],
  );

  return rows;
};

// Fetch a single transaction
const getTransactionById = async (userId, id) => {
  const [rows] = await db.execute(
    `${selectTransactions}
     WHERE t.id = ? AND t.user_id = ?`,
    [id, userId],
  );

  return rows[0] || null;
};

// Create transaction
const createTransaction = async (userId, transaction) => {
  const id = randomUUID();

  const { title, amount, type, categoryId, date } = transaction;

  await db.execute(
    `INSERT INTO transactions
     (id, user_id, title, amount, type, category_id, transaction_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, title, amount, type, categoryId, date],
  );

  return getTransactionById(userId, id);
};

// Update transaction
const updateTransaction = async (userId, id, transaction) => {
  const { title, amount, type, categoryId, date } = transaction;

  const [result] = await db.execute(
    `UPDATE transactions
     SET title = ?,
         amount = ?,
         type = ?,
         category_id = ?,
         transaction_date = ?
     WHERE id = ? AND user_id = ?`,
    [title, amount, type, categoryId, date, id, userId],
  );

  return result.affectedRows;
};

// Delete transaction
const deleteTransaction = async (userId, id) => {
  const [result] = await db.execute(
    `DELETE FROM transactions
     WHERE id = ? AND user_id = ?`,
    [id, userId],
  );

  return result.affectedRows;
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
