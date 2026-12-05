const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const express = require("express");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const router = require("../routes/reportRoutes");
const Report = require("../models/reportModel");

process.env.JWT_SECRET = "reports-test-only";
const token = (id, expiresIn = 300) =>
  jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn });
let server;
before(async () => {
  const app = express();
  app.use(cookieParser());
  app.use("/api/reports", router);
  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve).once("error", reject);
  });
});
after(async () => {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  await db.end();
});

function get(path, auth) {
  return fetch(`http://127.0.0.1:${server.address().port}/api/reports/${path}`, {
    headers: auth ? { Cookie: "token=" + auth } : {},
  });
}

test("each route authenticates and requires one valid month", async () => {
  for (const route of ["monthly", "category-wise", "export"]) {
    for (const auth of [undefined, "invalid", token(1, -60)]) {
      assert.equal((await get(route + "?month=2024-02", auth)).status, 401);
    }
    for (const query of ["", "month=", "month=2024-2", "month=2024-13", "month=2024-00",
      "month=2024-02-01", "month=2024-02&month=2024-03"]) {
      assert.equal((await get(route + "?" + query, token(1))).status, 400);
    }
  }
});

test("CSV protects formula prefixes and escapes user text without losing cents", async (t) => {
  const titles = ["=1", "+2", "-3", "@x", "  =1", "\t=1", "\rtext", "\ntext"];
  t.mock.method(Report, "getExportRows", async () => titles.map(title => ({
    title, amount: "99999999999999.99", type: "expense", category: 'Tea, "hot"\nfood', date: "2024-02-29",
  })));
  const response = await get("export?month=2024-02", token(1));
  assert.equal(await response.text(), "Title,Amount,Type,Category,Date\r\n" + titles.map(title =>
    `"'${title}",99999999999999.99,expense,"Tea, ""hot""\nfood",2024-02-29\r\n`).join(""));
});

test("monthly reports from MySQL", { skip: process.env.REPORT_MYSQL_TEST !== "1" }, async (t) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    t.mock.method(db, "execute", conn.execute.bind(conn));
    async function owner() {
      const [result] = await conn.execute("INSERT INTO users (email, password_hash) VALUES (?, ?)",
        [randomUUID() + "@example.test", "fixture"]);
      return result.insertId;
    }
    async function category(user, name) {
      const id = randomUUID();
      await conn.execute("INSERT INTO categories (id,user_id,name) VALUES (?,?,?)", [id, user, name]);
      return id;
    }
    const a = await owner();
    const b = await owner();
    const food = await category(a, "Food");
    const travel = await category(a, "Travel");
    const other = await category(b, "Food");
    for (const [user, cat, date, type, amount, title] of [
      [a, food, "2024-01-31", "expense", "3.00", "January"],
      [a, food, "2024-02-01", "income", "150.00", "Salary"],
      [a, food, "2024-02-15", "expense", "30.20", "Lunch"],
      [a, food, "2024-02-29", "expense", "20.30", "Dinner"],
      [a, travel, "2024-02-26", "expense", "10.00", "Bus"],
      [a, food, "2024-03-01", "income", "10.00", "March"],
      [a, food, "2025-02-28", "expense", "1.23", "February"],
      [a, food, "2025-03-01", "expense", "4.00", "March again"],
      [b, other, "2024-02-15", "income", "1.00", "Other salary"],
      [b, other, "2024-02-15", "expense", "2.01", "Other lunch"],
    ]) {
      await conn.execute(`INSERT INTO transactions
        (id,user_id,category_id,transaction_date,type,amount,title) VALUES (?,?,?,?,?,?,?)`,
        [randomUUID(), user, cat, date, type, amount, title]);
    }
    const report = (route, month, user = a) => get(route + "?month=" + month + "&userId=" + b, token(user));
    for (const [user, month, totalIncome, totalExpenses, netSavings, totalTransactions, savingsRate] of [
      [a, "2024-02", "150.00", "60.50", "89.50", 4, 59.67],
      [b, "2024-02", "1.00", "2.01", "-1.01", 2, -101],
      [a, "2025-02", "0.00", "1.23", "-1.23", 1, null],
      [a, "2026-12", "0.00", "0.00", "0.00", 0, null],
    ]) {
      const res = await report("monthly", month, user);
      assert.deepEqual(await res.json(), { success: true, message: "Monthly report fetched successfully",
        data: { month, totalIncome, totalExpenses, netSavings, totalTransactions, savingsRate } });
    }
    const categories = await report("category-wise", "2024-02");
    assert.deepEqual((await categories.json()).data, [
      { categoryId: food, category: "Food", totalAmount: "50.50", transactionCount: 2 },
      { categoryId: travel, category: "Travel", totalAmount: "10.00", transactionCount: 1 },
    ]);
    assert.deepEqual((await (await report("category-wise", "2026-12")).json()).data, []);
    const csv = await report("export", "2024-02");
    assert.match(csv.headers.get("content-type"), /^text\/csv; charset=utf-8$/i);
    assert.equal(csv.headers.get("content-disposition"), 'attachment; filename=report-2024-02.csv');
    const header = "Title,Amount,Type,Category,Date\r\n";
    assert.equal(await csv.text(), header + [
      '"Dinner",20.30,expense,"Food",2024-02-29',
      '"Bus",10.00,expense,"Travel",2024-02-26',
      '"Lunch",30.20,expense,"Food",2024-02-15',
      '"Salary",150.00,income,"Food",2024-02-01',
    ].join("\r\n") + "\r\n");
    assert.equal(await (await report("export", "2026-12")).text(), header);
  } finally {
    try { await conn.rollback(); } finally { conn.release(); }
  }
});
