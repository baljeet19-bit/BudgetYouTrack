const { randomUUID } = require("node:crypto");
const db = require("../config/db");

async function getCategories(userId) {
  const [rows] = await db.execute(
    `SELECT c.id, c.name, p.id IS NOT NULL AS predefined, 1 AS editable
     FROM categories c
     LEFT JOIN predefined_categories p ON p.name = c.name
     WHERE c.user_id = ? AND c.id NOT LIKE 'p-%'
     UNION ALL
     SELECT CONCAT(?, p.id), p.name, 1 AS predefined, 0 AS editable
     FROM predefined_categories p
     WHERE NOT EXISTS (
       SELECT 1 FROM categories c
       WHERE c.user_id = ? AND c.id NOT LIKE 'p-%' AND c.name = p.name
     )
     ORDER BY name, id`,
    [userId, `p-${userId}-`, userId],
  );
  return rows.map((category) => ({
    ...category,
    predefined: Boolean(category.predefined),
    editable: Boolean(category.editable),
  }));
}

async function ensureCategory(userId, id) {
  const prefix = `p-${userId}-`;
  if (id.startsWith(prefix)) {
    // Existing transaction and budget foreign keys point to categories.
    await db.execute(
      `INSERT INTO categories (id, user_id, name)
       SELECT ?, ?, p.name FROM predefined_categories p WHERE p.id = ?
       ON DUPLICATE KEY UPDATE id = categories.id`,
      [id, userId, id.slice(prefix.length)],
    );
  }
  const [rows] = await db.execute(
    "SELECT 1 FROM categories WHERE user_id = ? AND id = ?",
    [userId, id],
  );
  return rows.length > 0;
}

async function createCategory(userId, name) {
  const id = randomUUID();
  await db.execute(
    "INSERT INTO categories (id, user_id, name) VALUES (?, ?, ?)",
    [id, userId, name],
  );
  return { id, name };
}

async function updateCategory(userId, id, name) {
  const [result] = await db.execute(
    "UPDATE categories SET name = ? WHERE user_id = ? AND id = ? AND id NOT LIKE 'p-%'",
    [name, userId, id],
  );
  return result.affectedRows ? { id, name } : null;
}

async function deleteCategory(userId, id) {
  const [result] = await db.execute(
    `DELETE FROM categories
     WHERE user_id = ? AND id = ? AND id NOT LIKE 'p-%'
       AND NOT EXISTS (SELECT 1 FROM transactions WHERE user_id = ? AND category_id = ?)
       AND NOT EXISTS (SELECT 1 FROM budgets WHERE user_id = ? AND category_id = ?)`,
    [userId, id, userId, id, userId, id],
  );
  if (result.affectedRows) return "deleted";

  const [rows] = await db.execute(
    "SELECT 1 FROM categories WHERE user_id = ? AND id = ? AND id NOT LIKE 'p-%'",
    [userId, id],
  );
  return rows.length ? "in-use" : "missing";
}

module.exports = { getCategories, ensureCategory, createCategory, updateCategory, deleteCategory };
