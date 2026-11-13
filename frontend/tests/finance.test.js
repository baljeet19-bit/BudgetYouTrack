import test from "node:test";
import assert from "node:assert/strict";
import {
  budgetProgress, budgetsToWatch, categoryInUse, currentMonth, expenseByCategory, filterTransactions,
  formatCurrency, isValidDate, isValidMonth, monthlyCashFlow, monthlySpendingTrend, renameCategory, sortTransactions,
  transactionTotals, transactionsForMonth, validateBudget, validateCategory, validateTransaction,
} from "../src/utils/finance.js";

const categories = [{ id: "food", name: "Food" }, { id: "work", name: "Work" }];
const transaction = (changes = {}) => ({ id: "t1", title: "Lunch", amount: 25.5, type: "expense", category: "Food", date: "2026-09-30", ...changes });
const budget = (changes = {}) => ({ id: "b1", category: "Food", amount: 100, month: "2026-09", ...changes });

test("totals and aggregation preserve paise, include all income, and ignore income in category spending", () => {
  const transactions = [transaction({ amount: 0.1 }), transaction({ id: "t2", amount: 0.2 }), transaction({ id: "t3", amount: 1.05, type: "income", category: "Work" })];
  assert.deepEqual(transactionTotals(transactions), { income: 1.05, expense: 0.3, balance: 0.75, count: 3 });
  assert.deepEqual(expenseByCategory(transactions), [{ name: "Food", value: 0.3 }]);
  assert.deepEqual(transactionTotals([]), { income: 0, expense: 0, balance: 0, count: 0 });
  assert.match(formatCurrency(123456.78), /1,23,456\.78/);
});

test("category aggregation safely supports arbitrary names", () => {
  assert.deepEqual(expenseByCategory([transaction({ category: "__proto__" })]), [{ name: "__proto__", value: 25.5 }]);
});

test("date validation handles leap years and rejects missing or impossible dates", () => {
  for (const value of ["2024-02-29", "2000-02-29", "2026-09-30"]) assert.equal(isValidDate(value), true);
  for (const value of ["", undefined, "2026-02-29", "1900-02-29", "2026-04-31", "2026-09-00", "2026-13-01", "0000-01-01", "2026-9-01", "2026-01-01T00:00:00Z"]) assert.equal(isValidDate(value), false);
  assert.equal(isValidMonth("2026-12"), true);
  assert.equal(isValidMonth("2026-00"), false);
  assert.equal(currentMonth(new Date(2026, 9, 4)), "2026-10");
});

test("month boundaries, newest-first ordering, and combined filters use calendar dates", () => {
  const transactions = [transaction(), transaction({ id: "t2", date: "2026-10-01" }), transaction({ id: "t3", date: "2026-09-01", type: "income", category: "Work" })];
  assert.deepEqual(sortTransactions(transactions).map((item) => item.id), ["t2", "t1", "t3"]);
  assert.equal(transactions[0].id, "t1", "sorting does not mutate the original array");
  assert.deepEqual(transactionsForMonth(transactions, "2026-09").map((item) => item.id), ["t1", "t3"]);
  assert.deepEqual(filterTransactions(transactions, { type: "expense", category: "Food", month: "2026-09" }).map((item) => item.id), ["t1"]);
  assert.deepEqual(filterTransactions(transactions, { type: "income", category: "Food" }), []);
  assert.equal(filterTransactions([transaction({ category: "all" })], { category: "all" }).length, 1);
});

test("transaction validation requires every field and allows positive two-decimal amounts", () => {
  assert.deepEqual(validateTransaction(transaction(), categories), {});
  assert.deepEqual(Object.keys(validateTransaction({ title: " ", amount: 0, type: "bad", category: "Unknown", date: "" }, categories)).sort(), ["amount", "category", "date", "title", "type"]);
  for (const amount of ["", -1, 0, Infinity, NaN, "invalid", 0.001, "1e-9"]) assert.ok(validateTransaction(transaction({ amount }), categories).amount);
  assert.deepEqual(validateTransaction(transaction({ amount: "0.01" }), categories), {});
});

test("category names are trimmed, case-insensitive unique, and editable without self-collision", () => {
  assert.ok(validateCategory(" ", categories));
  assert.ok(validateCategory(" food ", categories));
  assert.equal(validateCategory(" FOOD ", categories, "food"), "");
  assert.equal(validateCategory("Travel", categories), "");
});

test("category renames update transactions and budgets atomically and retain IDs", () => {
  const data = { categories, transactions: [transaction(), transaction({ id: "t2", category: "Work" })], budgets: [budget()] };
  const updated = renameCategory(data, "food", " Dining ");
  assert.equal(updated.categories[0].name, "Dining");
  assert.equal(updated.transactions[0].category, "Dining");
  assert.equal(updated.budgets[0].category, "Dining");
  assert.equal(updated.transactions[0].id, "t1");
  assert.equal(updated.budgets[0].id, "b1");
  assert.equal(updated.transactions[1], data.transactions[1]);
  assert.equal(data.transactions[0].category, "Food");
  assert.equal(renameCategory(data, "missing", "Other"), data);
});

test("category deletion is blocked by transactions or budgets, including other months", () => {
  assert.equal(categoryInUse({ transactions: [transaction()], budgets: [] }, "Food"), true);
  assert.equal(categoryInUse({ transactions: [], budgets: [budget({ month: "2025-01" })] }, "Food"), true);
  assert.equal(categoryInUse({ transactions: [transaction()], budgets: [budget()] }, "Work"), false);
});

test("budget validation prevents duplicate category/month combinations and allows editing itself", () => {
  const existing = budget();
  assert.deepEqual(validateBudget(existing, categories, [existing]), {});
  assert.ok(validateBudget(budget({ id: "b2" }), categories, [existing]).duplicate);
  assert.deepEqual(validateBudget(budget({ id: "b2", month: "2026-10" }), categories, [existing]), {});
  assert.deepEqual(validateBudget(budget({ id: "b2", category: "Work" }), categories, [existing]), {});
  assert.ok(validateBudget(budget({ amount: 1e-9 }), categories, []).amount);
  assert.deepEqual(validateBudget(budget({ amount: 0.01 }), categories, []), {});
  assert.deepEqual(Object.keys(validateBudget(budget({ category: "Unknown", amount: -1, month: "2026-13" }), categories, [])).sort(), ["amount", "category", "month"]);
});

test("monthly cash flow includes income, negative net months, and zero-activity months", () => {
  const transactions = [
    transaction({ amount: 0.3, date: "2026-12-31", type: "income" }),
    transaction({ amount: 0.1, date: "2026-12-31" }),
    transaction({ amount: 0.2, date: "2026-12-31" }),
    transaction({ amount: 12, date: "2027-01-01" }),
    transaction({ amount: 25, date: "2027-03-01", type: "income" }),
    transaction({ amount: 100, date: "2026-09-30", type: "income" }),
  ];
  assert.deepEqual(monthlyCashFlow(transactions), [
    { month: "2026-10", income: 0, expense: 0, net: 0 },
    { month: "2026-11", income: 0, expense: 0, net: 0 },
    { month: "2026-12", income: 0.3, expense: 0.3, net: 0 },
    { month: "2027-01", income: 0, expense: 12, net: -12 },
    { month: "2027-02", income: 0, expense: 0, net: 0 },
    { month: "2027-03", income: 25, expense: 0, net: 25 },
  ]);
  assert.deepEqual(monthlyCashFlow([]), []);
});

test("spending trend spans six calendar months, fills gaps, and sums only expenses", () => {
  const transactions = [
    transaction({ amount: 0.1, date: "2027-02-02" }),
    transaction({ amount: 0.2, date: "2027-02-14" }),
    transaction({ amount: 25, date: "2026-12-31" }),
    transaction({ amount: 55, date: "2026-08-31" }),
    transaction({ amount: 500, date: "2027-03-01", type: "income" }),
  ];
  assert.deepEqual(monthlySpendingTrend(transactions), [
    { month: "2026-09", amount: 0 },
    { month: "2026-10", amount: 0 },
    { month: "2026-11", amount: 0 },
    { month: "2026-12", amount: 25 },
    { month: "2027-01", amount: 0 },
    { month: "2027-02", amount: 0.3 },
  ]);
  assert.deepEqual(monthlySpendingTrend([transactions.at(-1)]), []);
});

test("budget progress counts only matching expenses and preserves negative remaining amounts", () => {
  const transactions = [transaction({ amount: 65 }), transaction({ id: "t2", amount: 20, type: "income" }), transaction({ id: "t3", amount: 100, date: "2026-10-01" }), transaction({ id: "t4", amount: 200, category: "Work" })];
  assert.deepEqual(budgetProgress(budget(), transactions), { spent: 65, remaining: 35, percentage: 65, barPercentage: 65, status: "normal" });
  assert.equal(budgetProgress(budget(), [...transactions, transaction({ id: "t5", amount: 5 })]).status, "warning");
  assert.equal(budgetProgress(budget(), [transaction({ amount: 100 })]).status, "warning");
  const exceeded = budgetProgress(budget(), [transaction({ amount: 100.01 })]);
  assert.equal(exceeded.status, "exceeded");
  assert.equal(exceeded.remaining, -0.01);
  assert.equal(exceeded.barPercentage, 100);
  assert.ok(exceeded.percentage > 100);
  assert.equal(budgetProgress(budget(), []).percentage, 0);
});

test("Budget Watch ranks up to three current-month budgets by usage, including overspending", () => {
  const budgets = [
    budget({ id: "travel", category: "Travel", amount: 500 }),
    budget({ id: "work", category: "Work", amount: 50 }),
    budget({ id: "old", category: "Food", month: "2026-08", amount: 10 }),
    budget(),
    budget({ id: "rent", category: "Rent" }),
  ];
  const transactions = [
    transaction({ amount: 80 }),
    transaction({ id: "t2", category: "Work", amount: 65 }),
    transaction({ id: "t3", category: "Travel", amount: 200 }),
    transaction({ id: "t4", amount: 60, type: "income" }),
    transaction({ id: "t5", amount: 100, date: "2026-08-31" }),
  ];

  const entries = budgetsToWatch(budgets, transactions, "2026-09");
  assert.deepEqual(entries.map(({ budget: item, remaining }) => [item.category, remaining]), [
    ["Work", -15], ["Food", 20], ["Travel", 300],
  ]);
  assert.equal(entries[0].status, "exceeded");
  assert.deepEqual(budgetsToWatch(budgets, transactions, "2026-10"), []);
});
