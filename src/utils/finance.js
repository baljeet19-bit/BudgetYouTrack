const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatCurrency = (value) => currencyFormatter.format(value);
export const toPaise = (value) => Math.round(Number(value) * 100);

export function currentMonth(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function isValidMonth(value) {
  return typeof value === "string" && /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(value) && Number(value.slice(0, 4)) > 0;
}

export function isValidDate(value) {
  if (typeof value !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (!isValidMonth(value.slice(0, 7))) return false;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= days[month - 1];
}

export function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function formatMonth(value) {
  return new Date(`${value}-01T12:00:00`).toLocaleDateString("en-IN", {
    month: "long", year: "numeric",
  });
}

export function transactionsForMonth(transactions, month) {
  return transactions.filter((transaction) => transaction.date.slice(0, 7) === month);
}

export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
}

export function filterTransactions(transactions, { type = "all", category = null, month = "all" } = {}) {
  return sortTransactions(transactions).filter((transaction) =>
    (type === "all" || transaction.type === type) &&
    (category === null || transaction.category === category) &&
    (month === "all" || transaction.date.slice(0, 7) === month),
  );
}

export function transactionTotals(transactions) {
  let income = 0;
  let expense = 0;
  for (const transaction of transactions) {
    if (transaction.type === "income") income += toPaise(transaction.amount);
    if (transaction.type === "expense") expense += toPaise(transaction.amount);
  }
  return { income: income / 100, expense: expense / 100, balance: (income - expense) / 100, count: transactions.length };
}

export function expenseByCategory(transactions) {
  const totals = new Map();
  for (const transaction of transactions) {
    if (transaction.type !== "expense") continue;
    totals.set(transaction.category, (totals.get(transaction.category) ?? 0) + toPaise(transaction.amount));
  }
  return [...totals].map(([name, value]) => ({ name, value: value / 100 }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

export function budgetProgress(budget, transactions) {
  const spentPaise = transactionsForMonth(transactions, budget.month)
    .filter((transaction) => transaction.type === "expense" && transaction.category === budget.category)
    .reduce((total, transaction) => total + toPaise(transaction.amount), 0);
  const budgetPaise = toPaise(budget.amount);
  const percentage = (spentPaise / budgetPaise) * 100;
  return {
    spent: spentPaise / 100,
    remaining: (budgetPaise - spentPaise) / 100,
    percentage,
    barPercentage: Math.min(percentage, 100),
    status: percentage > 100 ? "exceeded" : percentage >= 70 ? "warning" : "normal",
  };
}

function amountError(amount) {
  const number = Number(amount);
  if (amount === "" || !Number.isFinite(number) || number <= 0) return "Enter an amount greater than zero.";
  if (!Number.isSafeInteger(toPaise(number)) || Math.abs(number * 100 - toPaise(number)) > 0.000001) {
    return "Enter an amount with at most two decimal places.";
  }
  return "";
}

export function validateTransaction(transaction, categories) {
  const errors = {};
  if (!transaction.title?.trim()) errors.title = "Enter a transaction title.";
  const amount = amountError(transaction.amount);
  if (amount) errors.amount = amount;
  if (!["income", "expense"].includes(transaction.type)) errors.type = "Choose income or expense.";
  if (!categories.some((category) => category.name === transaction.category)) errors.category = "Choose an existing category.";
  if (!isValidDate(transaction.date)) errors.date = "Choose a valid transaction date.";
  return errors;
}

export function validateCategory(name, categories, editingId) {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return "Enter a category name.";
  if (categories.some((category) => category.id !== editingId && category.name.toLowerCase() === normalized)) {
    return "A category with this name already exists.";
  }
  return "";
}

export function validateBudget(budget, categories, budgets) {
  const errors = {};
  if (!categories.some((category) => category.name === budget.category)) errors.category = "Choose an existing category.";
  const amount = amountError(budget.amount);
  if (amount) errors.amount = amount;
  if (!isValidMonth(budget.month)) errors.month = "Choose a valid budget month.";
  if (budgets.some((existing) => existing.id !== budget.id && existing.category === budget.category && existing.month === budget.month)) {
    errors.duplicate = "A budget already exists for this category and month.";
  }
  return errors;
}

export function categoryInUse(data, name) {
  return data.transactions.some((transaction) => transaction.category === name) ||
    data.budgets.some((budget) => budget.category === name);
}

export function renameCategory(data, id, name) {
  const previousName = data.categories.find((category) => category.id === id)?.name;
  if (previousName === undefined) return data;
  const nextName = name.trim();
  return {
    ...data,
    categories: data.categories.map((category) => category.id === id ? { ...category, name: nextName } : category),
    transactions: data.transactions.map((transaction) => transaction.category === previousName ? { ...transaction, category: nextName } : transaction),
    budgets: data.budgets.map((budget) => budget.category === previousName ? { ...budget, category: nextName } : budget),
  };
}
