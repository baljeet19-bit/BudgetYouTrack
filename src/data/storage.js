import { validateBudget, validateCategory, validateTransaction } from "../utils/finance.js";

export const STORAGE_KEY = "budgetyoutrack:data";
const VERSION = 1;
const browserStorage = () => window.localStorage;
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isId = (value) => Number.isSafeInteger(value) || (typeof value === "string" && value.trim() !== "");

export function encodeSnapshot({ transactions, categories, budgets }) {
  return JSON.stringify({ version: VERSION, transactions, categories, budgets });
}

export function decodeSnapshot(raw) {
  let snapshot;
  try {
    snapshot = JSON.parse(raw);
  } catch {
    return { error: "The file or saved data is not valid JSON." };
  }
  if (!isObject(snapshot)) return { error: "Expected a BudgetYouTrack backup." };
  if (snapshot.version !== VERSION) return { error: "This backup version is not supported." };
  const { transactions, categories, budgets } = snapshot;
  if (![transactions, categories, budgets].every(Array.isArray)) {
    return { error: "The backup must contain transactions, categories, and budgets." };
  }

  for (const [label, records] of Object.entries({ transactions, categories, budgets })) {
    const ids = new Set();
    for (const record of records) {
      if (!isObject(record) || !isId(record.id)) return { error: `Invalid ID in ${label}.` };
      // Select inputs and React list keys both represent IDs as strings.
      const key = String(record.id);
      if (ids.has(key)) return { error: `Duplicate ID in ${label}.` };
      ids.add(key);
    }
  }

  const checkedCategories = [];
  for (const { id, name } of categories) {
    if (typeof name !== "string" || name !== name.trim() || validateCategory(name, checkedCategories)) {
      return { error: "Category names must be nonblank, trimmed, and unique." };
    }
    checkedCategories.push({ id, name });
  }

  const checkedTransactions = [];
  for (const { id, title, amount, type, category, date } of transactions) {
    const transaction = { id, title, amount, type, category, date };
    if (typeof title !== "string" || typeof amount !== "number" ||
        Object.keys(validateTransaction(transaction, checkedCategories)).length) {
      return { error: "A transaction has an invalid title, amount, type, category, or date." };
    }
    checkedTransactions.push(transaction);
  }

  const checkedBudgets = [];
  const budgetMonths = new Map();
  for (const { id, category, amount, month } of budgets) {
    const budget = { id, category, amount, month };
    if (typeof amount !== "number" || Object.keys(validateBudget(budget, checkedCategories, [])).length) {
      return { error: "A budget has an invalid amount, category, or month." };
    }
    const months = budgetMonths.get(category) ?? new Set();
    if (months.has(month)) return { error: "More than one budget uses the same category and month." };
    months.add(month);
    budgetMonths.set(category, months);
    checkedBudgets.push(budget);
  }
  return { data: { transactions: checkedTransactions, categories: checkedCategories, budgets: checkedBudgets } };
}

export function readSavedData(getStorage = browserStorage) {
  let raw;
  try {
    raw = getStorage().getItem(STORAGE_KEY);
  } catch {
    return { kind: "unavailable", error: "Browser storage is unavailable." };
  }
  if (raw === null) return { raw };
  const result = decodeSnapshot(raw);
  return result.error ? { raw, kind: "invalid", error: result.error } : { raw, data: result.data };
}

export function writeSavedData(data, expectedRaw, getStorage = browserStorage) {
  try {
    const storage = getStorage();
    const raw = storage.getItem(STORAGE_KEY);
    if (raw !== (expectedRaw ?? null)) return { kind: "conflict", raw };
    const nextRaw = encodeSnapshot(data);
    if (nextRaw !== raw) storage.setItem(STORAGE_KEY, nextRaw);
    return { raw: nextRaw };
  } catch (error) {
    return {
      kind: "write",
      error: error?.name === "QuotaExceededError" ? "Browser storage is full." : "Browser storage is unavailable.",
    };
  }
}
