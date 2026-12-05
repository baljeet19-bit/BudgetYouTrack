import api from "../api/axiosInstance.js";
import { toPaise } from "../utils/finance.js";

export async function getDashboard(_key, signal) {
  const [summary, recent, spending, overview] = await Promise.all(
    ["summary", "recent-transactions", "category-spending", "expense-overview"]
      .map(async (path) => (await api.get(`/dashboard/${path}`, { signal })).data.data),
  );
  const monthlyTotals = overview.map(({ month, income, expense }) => ({
    month,
    income: Number(income),
    expense: Number(expense),
    net: (toPaise(income) - toPaise(expense)) / 100,
  }));
  return {
    totals: {
      income: Number(summary.totalIncome),
      expense: Number(summary.totalExpenses),
      balance: Number(summary.balance),
      count: Number(summary.totalTransactions),
    },
    recent,
    categories: spending.map(({ category, amount }) => ({ name: category, value: Number(amount) })),
    monthlyTotals,
  };
}
