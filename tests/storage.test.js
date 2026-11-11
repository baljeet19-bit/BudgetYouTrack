import test from "node:test";
import assert from "node:assert/strict";
import { createInitialData, createSampleData } from "../src/data/defaultData.js";
import { decodeSnapshot, encodeSnapshot, readSavedData, STORAGE_KEY, writeSavedData } from "../src/data/storage.js";
import { removeRecord, restoreRecord } from "../src/data/undo.js";

function example() {
  const data = createSampleData();
  data.transactions.push({ id: "new-expense", title: "Lunch", amount: 450, type: "expense", date: "2026-09-15", category: "Food" });
  data.budgets.push({ id: "new-budget", amount: 6500, month: "2026-09", category: "Food" });
  return data;
}

function memoryStorage(initial) {
  const items = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
  };
}

test("a fresh user gets the default categories without samples", () => {
  const data = createInitialData();
  assert.deepEqual(data.transactions, []);
  assert.deepEqual(data.budgets, []);
  assert.equal(data.categories.length, 7);
  assert.equal(createSampleData().transactions.length, 4);
});

test("backups round-trip numeric sample IDs, string IDs, and all three collections", () => {
  const data = example();
  assert.equal(JSON.parse(encodeSnapshot(data)).version, 1);
  assert.deepEqual(decodeSnapshot(encodeSnapshot(data)), { data });
});

test("backup validation rejects malformed JSON, versions, and collection shapes", () => {
  assert.match(decodeSnapshot("{").error, /JSON/);
  assert.match(decodeSnapshot(JSON.stringify({ version: 2, ...example() })).error, /version/);
  assert.match(decodeSnapshot(JSON.stringify({ version: 1, transactions: [], categories: [], budgets: null })).error, /contain/);
});

test("backup validation rejects invalid fields, references, and duplicate records", () => {
  const invalidChanges = [
    [(data) => { data.transactions[0].id = {}; }, /Invalid ID/],
    [(data) => { data.transactions[1].id = String(data.transactions[0].id); }, /Duplicate ID/],
    [(data) => { data.categories[1].name = "food"; }, /Category names/],
    [(data) => { data.transactions[0].title = 42; }, /transaction/],
    [(data) => { data.transactions[0].date = "2026-02-30"; }, /transaction/],
    [(data) => { data.transactions[0].category = "Missing"; }, /transaction/],
    [(data) => { data.transactions[0].amount = "450"; }, /transaction/],
    [(data) => { data.transactions[0].amount = 1e-9; }, /transaction/],
    [(data) => { data.budgets[0].amount = 1e-9; }, /budget/],
    [(data) => { data.budgets[0].month = "2026-13"; }, /budget/],
    [(data) => { data.budgets.push({ ...data.budgets[0], id: "duplicate" }); }, /same category and month/],
  ];
  for (const [change, message] of invalidChanges) {
    const data = example();
    change(data);
    assert.match(decodeSnapshot(encodeSnapshot(data)).error, message);
  }
});

test("storage round-trips records and prevents overwriting a changed snapshot", () => {
  const storage = memoryStorage();
  const getStorage = () => storage;
  assert.deepEqual(readSavedData(getStorage), { raw: null });
  const data = example();
  const { raw } = writeSavedData(data, null, getStorage);
  assert.deepEqual(readSavedData(getStorage), { raw, data });
  const empty = createInitialData();
  assert.deepEqual(writeSavedData(empty, null, getStorage), { kind: "conflict", raw });
  assert.deepEqual(readSavedData(getStorage).data, data);
  assert.ok(writeSavedData(empty, raw, getStorage).raw);
  assert.deepEqual(readSavedData(getStorage).data, empty);
});

test("unreadable snapshots can be identified and preserved until replacement", () => {
  for (const original of ["{", '{"version":2}']) {
    const storage = memoryStorage(original);
    const getStorage = () => storage;
    assert.equal(readSavedData(getStorage).kind, "invalid");
    assert.equal(writeSavedData(example(), null, getStorage).kind, "conflict");
    assert.equal(storage.getItem(STORAGE_KEY), original);
    assert.ok(writeSavedData(example(), original, getStorage).raw);
  }
});

test("storage access and quota failures are reported without losing the saved copy", () => {
  const denied = () => { throw new Error("access denied"); };
  assert.equal(readSavedData(denied).kind, "unavailable");
  assert.equal(writeSavedData(example(), null, denied).kind, "write");
  const original = encodeSnapshot(example());
  const storage = memoryStorage(original);
  const limited = () => ({
    ...storage,
    setItem() { throw new DOMException("full", "QuotaExceededError"); },
  });
  assert.match(writeSavedData(createInitialData(), original, limited).error, /full/);
  assert.equal(storage.getItem(STORAGE_KEY), original);
});

test("undo inserts only the deleted record at its original position", () => {
  const data = example();
  for (const collection of ["transactions", "budgets"]) {
    const record = data[collection][collection === "transactions" ? 1 : 0];
    const result = removeRecord(data, collection, record.id);
    assert.equal(result.data[collection].length, data[collection].length - 1);
    const unrelatedEdit = [{ id: "renamed", name: "Groceries" }];
    const restored = restoreRecord({ ...result.data, categories: unrelatedEdit }, result.undo);
    assert.deepEqual(restored[collection], data[collection]);
    assert.equal(restored.categories, unrelatedEdit);
  }
});
