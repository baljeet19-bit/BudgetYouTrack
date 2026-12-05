const { createHash, randomUUID } = require("node:crypto");
const db = require("../config/db");

async function getBackup(userId) {
  const connection = await db.getConnection();
  try {
    await connection.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
    await connection.beginTransaction();
    const [categories] = await connection.execute(
      "SELECT id, name FROM categories WHERE user_id = ? ORDER BY name", [userId],
    );
    const [transactions] = await connection.execute(
      `SELECT t.id, t.title, CAST(t.amount AS CHAR) AS amount, t.type, c.name AS category,
              DATE_FORMAT(t.transaction_date, '%Y-%m-%d') AS date
       FROM transactions t JOIN categories c ON c.id = t.category_id AND c.user_id = t.user_id
       WHERE t.user_id = ? ORDER BY t.id`, [userId],
    );
    const [budgets] = await connection.execute(
      `SELECT b.id, c.name AS category, CAST(b.amount AS CHAR) AS amount,
              DATE_FORMAT(b.budget_month, '%Y-%m') AS month
       FROM budgets b JOIN categories c ON c.id = b.category_id AND c.user_id = b.user_id
       WHERE b.user_id = ? ORDER BY b.id`, [userId],
    );
    await connection.commit();
    return { version: 1, categories, transactions, budgets };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function restoreBackup(userId, backup) {
  const connection = await db.getConnection();
  const added = { categories: 0, transactions: 0, budgets: 0 };

  try {
    await connection.beginTransaction();
    // Serialize restores for this account and reject tokens for deleted accounts.
    const [owners] = await connection.execute("SELECT id FROM users WHERE id = ? FOR UPDATE", [userId]);
    if (owners.length === 0) {
      await connection.rollback();
      return null;
    }

    const categoryIds = new Map();
    for (const { name } of backup.categories) {
      const [[existing]] = await connection.execute(
        "SELECT id FROM categories WHERE user_id = ? AND name = ? FOR UPDATE", [userId, name],
      );
      let id = existing?.id;
      if (!id) {
        const [[predefined]] = await connection.execute(
          "SELECT id, name FROM predefined_categories WHERE name = ?", [name],
        );
        id = predefined ? `p-${userId}-${predefined.id}` : randomUUID();
        await connection.execute(
          "INSERT INTO categories (id, user_id, name) VALUES (?, ?, ?)",
          [id, userId, predefined?.name ?? name],
        );
        added.categories++;
      }
      categoryIds.set(name, id);
    }

    for (const transaction of backup.transactions) {
      // Keep retries idempotent without copying record IDs between accounts.
      const id = createHash("sha256").update(`backup:${userId}:${transaction.id}`).digest("hex").slice(0, 36);
      const [existing] = await connection.execute(
        "SELECT id FROM transactions WHERE user_id = ? AND id IN (?, ?) FOR UPDATE",
        [userId, String(transaction.id), id],
      );
      if (existing.length) continue;
      await connection.execute(
        `INSERT INTO transactions (id, user_id, title, amount, type, category_id, transaction_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, userId, transaction.title, transaction.amount, transaction.type, categoryIds.get(transaction.category), transaction.date],
      );
      added.transactions++;
    }

    for (const budget of backup.budgets) {
      const categoryId = categoryIds.get(budget.category);
      const monthStart = budget.month + "-01";
      const [existing] = await connection.execute(
        "SELECT id FROM budgets WHERE user_id = ? AND category_id = ? AND budget_month = ? FOR UPDATE",
        [userId, categoryId, monthStart],
      );
      if (existing.length) continue;
      await connection.execute(
        "INSERT INTO budgets (id, user_id, category_id, budget_month, amount) VALUES (?, ?, ?, ?, ?)",
        [randomUUID(), userId, categoryId, monthStart, budget.amount],
      );
      added.budgets++;
    }

    await connection.commit();
    return added;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { getBackup, restoreBackup };
