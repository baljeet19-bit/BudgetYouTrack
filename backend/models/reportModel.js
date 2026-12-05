const db = require("../config/db");

const period = "t.user_id = ? AND t.transaction_date BETWEEN ? AND LAST_DAY(?)";
const categoryJoin = "JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id";

function periodParams(userId, month) {
  const start = month + "-01";
  return [userId, start, start];
}

const getMonthly = async (userId, month) => {
  const [rows] = await db.execute(
    `WITH totals AS (
       SELECT COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0.00) AS totalIncome,
              COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount END), 0.00) AS totalExpenses,
              COUNT(*) AS totalTransactions
       FROM transactions t WHERE ${period}
     )
     SELECT totals.*, totalIncome - totalExpenses AS netSavings,
            ROUND((totalIncome - totalExpenses) * 100 / NULLIF(totalIncome, 0), 2) AS savingsRate
     FROM totals`,
    periodParams(userId, month),
  );
  const row = rows[0];
  return { month, ...row, savingsRate: row.savingsRate === null ? null : Number(row.savingsRate) };
};

const getCategoryWise = async (userId, month) => {
  const [rows] = await db.execute(
    `SELECT c.id AS categoryId, c.name AS category,
            SUM(t.amount) AS totalAmount, COUNT(*) AS transactionCount
     FROM transactions t ${categoryJoin}
     WHERE ${period} AND t.type = 'expense'
     GROUP BY c.id, c.name
     ORDER BY totalAmount DESC, c.id ASC`,
    periodParams(userId, month),
  );
  return rows;
};

const getExportRows = async (userId, month) => {
  const [rows] = await db.execute(
    `SELECT t.title, t.amount, t.type, c.name AS category,
            DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS date
     FROM transactions t ${categoryJoin}
     WHERE ${period}
     ORDER BY t.transaction_date DESC, t.created_at DESC, t.id DESC`,
    periodParams(userId, month),
  );
  return rows;
};

module.exports = { getMonthly, getCategoryWise, getExportRows };
