const { randomUUID } = require("node:crypto");
const db = require("../config/db");

const getBudgets = async (userId, monthStart) => {
  const [rows] = await db.execute(
    `SELECT b.id, b.category_id AS categoryId, c.name AS category,
            DATE_FORMAT(b.budget_month, '%Y-%m') AS month, b.amount,
            COALESCE(SUM(t.amount), 0.00) AS spent,
            b.amount - COALESCE(SUM(t.amount), 0.00) AS remaining
     FROM budgets b
     JOIN categories c ON c.user_id = b.user_id AND c.id = b.category_id
     LEFT JOIN transactions t
       ON t.user_id = b.user_id AND t.category_id = b.category_id
       AND t.type = 'expense'
       AND t.transaction_date BETWEEN b.budget_month AND LAST_DAY(b.budget_month)
     WHERE b.user_id = ? AND b.budget_month = ?
     GROUP BY b.id, b.category_id, c.name, b.budget_month, b.amount
     ORDER BY c.name, b.id`,
    [userId, monthStart],
  );
  return rows;
};

const ownsCategory = async (userId, categoryId) => {
  const [rows] = await db.execute(
    "SELECT 1 FROM categories WHERE user_id = ? AND id = ?",
    [userId, categoryId],
  );
  return rows.length > 0;
};

const createBudget = async (userId, { categoryId, month, amount }) => {
  const id = randomUUID();
  await db.execute(
    `INSERT INTO budgets (id, user_id, category_id, budget_month, amount)
     VALUES (?, ?, ?, ?, ?)`,
    [id, userId, categoryId, month + "-01", amount],
  );
  return id;
};

const updateBudget = async (userId, id, { categoryId, month, amount }) => {
  const [result] = await db.execute(
    `UPDATE budgets SET category_id = ?, budget_month = ?, amount = ?
     WHERE id = ? AND user_id = ?`,
    [categoryId, month + "-01", amount, id, userId],
  );
  return result.affectedRows;
};

const deleteBudget = async (userId, id) => {
  const [result] = await db.execute(
    "DELETE FROM budgets WHERE id = ? AND user_id = ?",
    [id, userId],
  );
  return result.affectedRows;
};

module.exports = { getBudgets, ownsCategory, createBudget, updateBudget, deleteBudget };
