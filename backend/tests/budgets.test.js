const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const jwt = require("jsonwebtoken");
const router = require("../routes/budgetRoutes");
const Budget = require("../models/budgetModel");
const db = require("../config/db");
const { createCsrfToken } = require("../middleware/csrfProtection");

process.env.JWT_SECRET = "budget-test-key";
const token = (id, expiresIn = 300) =>
  jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn });
const body = { categoryId: "food", month: "2026-12", amount: "5000.00" };

// Dispatch through the Express router without opening a listening socket.
function request(method, url, auth, body) {
  const query = Object.fromEntries(new URL(url, "http://localhost").searchParams);
  return new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(json) { resolve({ status: this.statusCode, ...json }); },
    };
    const req = {
      method, url, query, body,
      cookies: { token: auth },
      get: (name) => auth && name === "X-CSRF-Token" ? createCsrfToken(auth) : undefined,
    };
    router.handle(req, res,
      (err) => reject(err || new Error("Unmatched route")));
  });
}

test("all budget routes require an unexpired JWT", async () => {
  for (const [method, url] of [["GET", "/"], ["POST", "/"], ["PUT", "/id"], ["DELETE", "/id"]]) {
    for (const auth of [undefined, token(1, -60)]) {
      assert.equal((await request(method, url, auth, body)).status, 401);
    }
  }
});

test("invalid months, amounts and category IDs return 400", async () => {
  const auth = token(1);
  for (const month of ["", "0000-01", "2026-13", "2026-00", "2026-1", "2026-12-01"]) {
    assert.equal((await request("GET", "/?month=" + month, auth)).status, 400);
    assert.equal((await request("POST", "/", auth, { ...body, month })).status, 400);
  }
  for (const amount of ["0", "0.00", "-1", "1e2", "0.001", "100000000000000", 1.23, null]) {
    assert.equal((await request("PUT", "/id", auth, { ...body, amount })).status, 400);
  }
  assert.equal((await request("POST", "/", auth, { ...body, categoryId: " " })).status, 400);
});

test("writes use the JWT owner and translate model errors", async (t) => {
  const auth = token(1);
  const owns = t.mock.method(db, "execute", async () => [[]]);
  assert.equal((await request("POST", "/", auth, { ...body, userId: "2" })).status, 400);
  assert.deepEqual(owns.mock.calls[0].arguments[1], ["1", "food"]);
  owns.mock.mockImplementation(async () => [[{ owned: 1 }]]);
  t.mock.method(Budget, "createBudget", async () => {
    throw Object.assign(new Error(), { code: "ER_DUP_ENTRY" });
  });
  assert.equal((await request("POST", "/", auth, body)).status, 409);
  for (const [method, name] of [["PUT", "updateBudget"], ["DELETE", "deleteBudget"]]) {
    const op = t.mock.method(Budget, name, async () => 0);
    assert.equal((await request(method, "/missing", auth, { ...body, userId: "2" })).status, 404);
    assert.deepEqual(op.mock.calls[0].arguments.slice(0, 2), ["1", "missing"]);
  }
});

test("MySQL CRUD, ownership, duplicates and monthly expense totals", {
  skip: process.env.BUDGET_MYSQL_TEST !== "1",
}, async (t) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    t.mock.method(db, "execute", conn.execute.bind(conn));
    const owners = [];
    for (let i = 0; i < 2; i++) {
      const [user] = await conn.execute(
        "INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)",
        [randomUUID() + "@example.test", "fixture", "Budget Test"],
      );
      const categoryId = randomUUID();
      await conn.execute("INSERT INTO categories (id, user_id, name) VALUES (?, ?, ?)",
        [categoryId, user.insertId, "Food"]);
      owners.push({ id: user.insertId, categoryId, auth: token(user.insertId) });
    }
    const [a, b] = owners;
    const input = { ...body, categoryId: a.categoryId, userId: b.id };
    const create = await request("POST", "/", a.auth, input);
    assert.equal(create.status, 201);
    const path = "/" + create.data.id;
    const list = () => request("GET", "/?month=2026-12", a.auth);
    assert.deepEqual((await list()).data, [{ id: create.data.id, categoryId: a.categoryId,
      category: "Food", month: body.month, amount: "5000.00", spent: "0.00", remaining: "5000.00" }]);
    assert.equal((await request("POST", "/", a.auth, input)).status, 409);
    assert.equal((await request("POST", "/", b.auth, input)).status, 400);
    const other = { ...input, categoryId: b.categoryId };
    assert.equal((await request("PUT", path, a.auth, other)).status, 400);
    assert.equal((await request("PUT", path, b.auth, other)).status, 404);
    assert.equal((await request("DELETE", path, b.auth)).status, 404);
    assert.deepEqual((await request("GET", "/?month=2026-12", b.auth)).data, []);
    for (const [owner, date, type, amount] of [
      [a, "2026-12-01", "expense", "3500.01"], [a, "2026-12-31", "expense", "1500.09"],
      [a, "2026-12-01", "income", "100.00"], [a, "2026-11-30", "expense", "1.00"],
      [a, "2027-01-01", "expense", "2.00"], [b, "2026-12-10", "expense", "3.00"],
    ]) {
      await conn.execute(
        `INSERT INTO transactions (id, user_id, category_id, title, transaction_date, type, amount)
         VALUES (?, ?, ?, 'Fixture', ?, ?, ?)`, [randomUUID(), owner.id, owner.categoryId, date, type, amount],
      );
    }
    const [row] = (await list()).data;
    assert.equal(row.spent, "5000.10");
    assert.equal(row.remaining, "-0.10");
    const jan = { ...input, month: "2027-01", amount: "99999999999999.99" };
    const second = await request("POST", "/", a.auth, jan);
    assert.equal(second.status, 201);
    assert.equal((await request("PUT", path, a.auth, jan)).status, 409);
    assert.equal((await request("DELETE", "/" + second.data.id, a.auth)).status, 200);
    assert.equal((await request("PUT", path, a.auth, jan)).status, 200);
    assert.deepEqual((await list()).data, []);
    const [updated] = (await request("GET", "/?month=2027-01", a.auth)).data;
    assert.equal(updated.remaining, "99999999999997.99");
    assert.equal((await request("DELETE", path, a.auth)).status, 200);
    assert.equal((await request("DELETE", path, a.auth)).status, 404);
  } finally {
    try { await conn.rollback(); } finally { conn.release(); await db.end(); }
  }
});
