const db = require("../config/db");

async function createUser(email, passwordHash, name = null) {
  const [result] = await db.execute(
    "INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)",
    [email, passwordHash, name],
  );

  return { id: result.insertId, email };
}

const findUserByEmail = async (email) => {
  const [rows] = await db.execute(
    `SELECT id, name, email, password_hash
     FROM users
     WHERE email = ?`,
    [email]
  );

  return rows[0] || null;
};

async function findProfileById(id) {
  const [rows] = await db.execute(
    "SELECT id, name, email FROM users WHERE id = ?",
    [id],
  );
  return rows[0] || null;
}

module.exports = { createUser, findUserByEmail, findProfileById };

