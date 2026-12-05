const db = require("../config/db");

const getSummary = async (userId) => {
  const [rows] = await db.execute(
    `SELECT
      COALESCE(SUM(
        CASE WHEN type = 'income' THEN amount ELSE 0 END
      ), 0) AS totalIncome,

      COALESCE(SUM(
        CASE WHEN type = 'expense' THEN amount ELSE 0 END
      ), 0) AS totalExpenses,

      COALESCE(SUM(
        CASE WHEN type = 'income' THEN amount ELSE -amount END
      ), 0) AS balance,
      COUNT(*) AS totalTransactions

    FROM transactions
    WHERE user_id = ?`,
    [userId],
  );

  return rows[0];
};

const getRecentTransactions = async (userId) => {
  const [rows] = await db.execute(
    `SELECT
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

    WHERE t.user_id = ?

    ORDER BY
      t.transaction_date DESC,
      t.created_at DESC,
      t.id DESC

    LIMIT 5`,
    [userId],
  );

  return rows;
};

const getCategorySpending = async (userId) => {
  const [rows] = await db.execute(
    `SELECT
      c.id AS categoryId,
      c.name AS category,
      SUM(t.amount) AS amount

    FROM transactions t

    INNER JOIN categories c
      ON t.category_id = c.id
      AND t.user_id = c.user_id

    WHERE t.user_id = ?
      AND t.type = 'expense'

    GROUP BY c.id, c.name

    ORDER BY amount DESC, c.id ASC`,
    [userId],
  );

  return rows;
};

const getExpenseOverview = async (userId) => {
  const [rows] = await db.execute(
    `WITH RECURSIVE months AS (
      SELECT CAST(
        DATE_FORMAT(CURDATE(), '%Y-%m-01') AS DATE
      ) - INTERVAL 5 MONTH AS month_start

      UNION ALL

      SELECT month_start + INTERVAL 1 MONTH
      FROM months
      WHERE month_start <
        CAST(DATE_FORMAT(CURDATE(), '%Y-%m-01') AS DATE)
    )

    SELECT
      DATE_FORMAT(m.month_start, '%Y-%m') AS month,

      COALESCE(SUM(
        CASE WHEN t.type = 'income'
        THEN t.amount ELSE 0 END
      ), 0) AS income,

      COALESCE(SUM(
        CASE WHEN t.type = 'expense'
        THEN t.amount ELSE 0 END
      ), 0) AS expense

    FROM months m

    LEFT JOIN transactions t
      ON t.user_id = ?
      AND t.transaction_date >= m.month_start
      AND t.transaction_date < m.month_start + INTERVAL 1 MONTH

    GROUP BY m.month_start

    ORDER BY m.month_start ASC`,
    [userId],
  );

  return rows;
};

module.exports = {
  getSummary,
  getRecentTransactions,
  getCategorySpending,
  getExpenseOverview,
};
