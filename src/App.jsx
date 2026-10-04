import Navbar from "./components/layout/Navbar.jsx";
import Dashboard from "./components/layout/Dashboard.jsx";
import { Routes, Route, Navigate } from "react-router";
import Transaction from "./pages/Transaction.jsx";
import Budgets from "./pages/Budgets.jsx";
import Categories from "./pages/Categories.jsx";
import Reports from "./pages/Reports.jsx";
import { useState } from "react";
import { categoryInUse, renameCategory } from "./utils/finance.js";
import { createInitialData } from "./data/defaultData.js";

export default function App() {
  const [data, setData] = useState(createInitialData);
  const { transactions, categories, budgets } = data;

  const saveTransaction = (transaction) => setData((current) => ({
    ...current,
    transactions: current.transactions.some((item) => item.id === transaction.id)
      ? current.transactions.map((item) => item.id === transaction.id ? transaction : item)
      : [transaction, ...current.transactions],
  }));

  const deleteTransaction = (id) => setData((current) => ({
    ...current, transactions: current.transactions.filter((item) => item.id !== id),
  }));

  const saveCategory = (category) => setData((current) =>
    current.categories.some((item) => item.id === category.id)
      ? renameCategory(current, category.id, category.name)
      : { ...current, categories: [...current.categories, category] },
  );

  const deleteCategory = (category) => {
    if (categoryInUse(data, category.name)) return "This category is being used by existing transactions or budgets.";
    setData((current) => categoryInUse(current, category.name) ? current : {
      ...current, categories: current.categories.filter((item) => item.id !== category.id),
    });
    return "";
  };

  const saveBudget = (budget) => setData((current) => ({
    ...current,
    budgets: current.budgets.some((item) => item.id === budget.id)
      ? current.budgets.map((item) => item.id === budget.id ? budget : item)
      : [budget, ...current.budgets],
  }));

  const deleteBudget = (id) => setData((current) => ({
    ...current, budgets: current.budgets.filter((item) => item.id !== id),
  }));

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard transactions={transactions} />
          }
        />
        <Route
          path="/transaction"
          element={
            <Transaction
              transactions={transactions}
              categories={categories}
              onSaveTransaction={saveTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          }
        />
        <Route path="/transactions" element={<Navigate to="/transaction" replace />} />
        <Route path="/categories" element={<Categories categories={categories} onSaveCategory={saveCategory} onDeleteCategory={deleteCategory} />} />
        <Route path="/budgets" element={<Budgets categories={categories} budgets={budgets} transactions={transactions} onSaveBudget={saveBudget} onDeleteBudget={deleteBudget} />} />
        <Route path="/reports" element={<Reports transactions={transactions} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
