const assert = require("node:assert/strict");
const test = require("node:test");
const db = require("../config/db");
const { getBackup, restoreBackup } = require("../models/backupModel");
const { restoreBackup: restoreRequest } = require("../controllers/backupController");

const backup = {
  version: 1,
  userId: "99",
  categories: [{ id: 1, name: "Food" }],
  transactions: [{ id: 1, title: "Lunch", amount: 12.34, type: "expense", category: "Food", date: "2026-12-04" }],
  budgets: [{ id: 1, category: "Food", amount: 25, month: "2026-12" }],
};

test("backup queries only read the signed-in account", async (t) => {
  const queries = [];
  const connection = {
    query: async () => {},
    execute: async (sql, parameters) => {
      queries.push(sql);
      assert.deepEqual(parameters, ["41"]);
      assert.match(sql, /WHERE (?:[tb]\.)?user_id = \?/);
      return [[]];
    },
    beginTransaction: async () => {},
    commit: async () => {},
    release: () => {},
  };
  t.mock.method(db, "getConnection", async () => connection);

  assert.deepEqual(await getBackup("41"), { version: 1, categories: [], transactions: [], budgets: [] });
  assert.equal(queries.length, 3);
});

test("restore scopes records to each account, skips retries, and rolls back on write failure", async (t) => {
  const categories = new Map();
  const transactions = new Map();
  const budgets = new Map();
  const transactionEvents = [];
  let rejectBudget = false;

  t.mock.method(db, "getConnection", async () => ({
    beginTransaction: async () => transactionEvents.push("begin"),
    commit: async () => transactionEvents.push("commit"),
    rollback: async () => transactionEvents.push("rollback"),
    release: () => transactionEvents.push("release"),
    async execute(sql, args) {
      if (sql.includes("FROM users")) return [[{ id: args[0] }]];
      if (sql.includes("FROM predefined_categories")) return [[{ id: "food", name: "Food" }]];
      if (sql.includes("FROM categories")) return [[categories.get(args[0])].filter(Boolean)];
      if (sql.includes("FROM transactions")) {
        return [[transactions.get(args[0])].filter((record) => record && args.slice(1).includes(record.id))];
      }
      if (sql.includes("FROM budgets")) return [[budgets.get(args[0])].filter(Boolean)];
      const [id, owner] = args;
      assert.notEqual(owner, backup.userId);
      if (sql.includes("INSERT INTO categories")) categories.set(owner, { id });
      if (sql.includes("INSERT INTO transactions")) {
        assert.equal(args[5], `p-${owner}-food`);
        transactions.set(owner, { id });
      }
      if (sql.includes("INSERT INTO budgets")) {
        if (rejectBudget) throw new Error("insert failed");
        assert.equal(args[2], `p-${owner}-food`);
        budgets.set(owner, { id });
      }
      return [{}];
    },
  }));

  const added = { categories: 1, transactions: 1, budgets: 1 };
  assert.deepEqual(await restoreBackup("41", backup), added);
  assert.deepEqual(await restoreBackup("41", backup), { categories: 0, transactions: 0, budgets: 0 });
  assert.deepEqual(await restoreBackup("42", backup), added);
  assert.notEqual(transactions.get("41").id, transactions.get("42").id);

  rejectBudget = true;
  await assert.rejects(restoreBackup("43", backup), /insert failed/);
  assert.deepEqual(transactionEvents.slice(-3), ["begin", "rollback", "release"]);
});

test("restore rejects invalid money, missing category references, and malformed rows", async (t) => {
  t.mock.method(db, "getConnection", async () => assert.fail("invalid backup reached MySQL"));
  const response = {
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
  };

  for (const record of [null, { ...backup.transactions[0], amount: "2.001" }, { ...backup.transactions[0], category: "Unknown" }]) {
    await restoreRequest({ user: { id: "41" }, body: { ...backup, transactions: [record] } }, response);
    assert.equal(response.code, 400);
  }
});
