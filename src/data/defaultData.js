import transactions from "./expanse.js";
import categories from "./categories.js";

export function createInitialData() {
  return {
    transactions: transactions.map((transaction) => ({ ...transaction })),
    categories: categories.map((category) => ({ ...category })),
    budgets: [],
  };
}
