const { readFile } = require("node:fs/promises");
const { join } = require("node:path");
const db = require("../config/db");

async function main() {
  try {
    const sql = await readFile(join(__dirname, "../migrations/003_create_predefined_categories.sql"), "utf8");
    for (const statement of sql.trim().split(/;\s*/).filter(Boolean)) {
      await db.query(statement);
    }
    console.log("Predefined categories are ready.");
  } catch (error) {
    console.error("Could not seed default categories:", error.code || error.name);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
