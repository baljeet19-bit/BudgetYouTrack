import transactions from "./expanse.js";
import categories from "./categories.js";

export function createInitialData() {
  return {
    transactions: [],
    categories: categories.map((category) => ({ ...category })),
    budgets: [],
  };
}

export function createSampleData() {
  return { ...createInitialData(), transactions: transactions.map((transaction) => ({ ...transaction })) };
}
