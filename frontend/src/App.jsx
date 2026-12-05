import { useState, useEffect } from "react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory as deleteCategoryAPI,
} from "./services/categoryService";

import { Routes, Route, Navigate } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction as deleteTransactionAPI,
} from "./services/transactionService.js";
import Navbar from "./components/layout/Navbar.jsx";
import { ProtectedRoutes } from "./components/ProtectedRoutes.jsx";
import Dashboard from "./components/layout/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Transaction from "./pages/Transaction.jsx";
import Budgets from "./pages/Budgets.jsx";
import Categories from "./pages/Categories.jsx";
import Reports from "./pages/Reports.jsx";
import Data from "./pages/Data.jsx";

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoutes />}>
        <Route path="/*" element={<FinanceApp key={user?.id} />} />
      </Route>
    </Routes>
  );
}

function FinanceApp() {
  const [apiTransactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");
  const [transactionRefresh, setTransactionRefresh] = useState(0);
  const [transactionBusy, setTransactionBusy] = useState(false);
  const [apiCategories, setApiCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [categoryRefresh, setCategoryRefresh] = useState(0);

  const [restoreRevision, setRestoreRevision] = useState(0);
  const categoryNames = new Map(apiCategories.map(({ id, name }) => [id, name]));
  const transactions = apiTransactions.map((transaction) => ({
    ...transaction,
    category: categoryNames.get(transaction.categoryId) ?? transaction.category,
  }));

  useEffect(() => {
    let ignore = false;
    getTransactions()
      .then(({ data }) => {
        if (!ignore) setTransactions(data);
      })
      .catch((error) => {
        if (!ignore) {
          setTransactionsError(error.response?.data?.message || "Failed to fetch transactions.");
        }
      })
      .finally(() => {
        if (!ignore) setTransactionsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [transactionRefresh]);

  function refreshTransactions() {
    setTransactionsLoading(true);
    setTransactionsError("");
    setTransactionRefresh((previous) => previous + 1);
  }

  async function saveTransaction(id, transaction) {
    setTransactionBusy(true);
    try {
      const { data: saved } = id
        ? await updateTransaction(id, transaction)
        : await createTransaction(transaction);
      setTransactions((current) =>
        id ? current.map((item) => item.id === id ? saved : item) : [saved, ...current],
      );
    } finally {
      setTransactionBusy(false);
    }
  }

  async function deleteTransaction(id) {
    setTransactionBusy(true);
    try {
      await deleteTransactionAPI(id);
      setTransactions((current) => current.filter((item) => item.id !== id));
    } finally {
      setTransactionBusy(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    const fetchCategories = async () => {
      try {
        const result = await getCategories();

        if (!ignore) {
          setApiCategories(result.data);
        }
      } catch (error) {
        if (!ignore) {
          setCategoriesError(
            error.response?.data?.message || "Failed to fetch categories",
          );
        }
      } finally {
        if (!ignore) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      ignore = true;
    };
  }, [categoryRefresh]);

  function refreshCategories() {
    setCategoriesLoading(true);
    setCategoriesError("");
    setCategoryRefresh((previous) => previous + 1);
  }

  async function saveCategory(category) {
    const categoryData = { name: category.name };
    const result = category.id
      ? await updateCategory(category.id, categoryData)
      : await createCategory(categoryData);

    refreshCategories();
    return result;
  }

  async function deleteCategory(id) {
    const result = await deleteCategoryAPI(id);
    refreshCategories();
    return result;
  }

  function refreshAfterRestore() {
    refreshTransactions();
    refreshCategories();
    setRestoreRevision((previous) => previous + 1);
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-content">
        <Routes>
          <Route
            path="/"
            element={<Dashboard key={restoreRevision} />}
          />
          <Route
            path="/transaction"
            element={
              <Transaction
                transactions={transactions}
                categories={apiCategories}
                loading={transactionsLoading}
                apiError={transactionsError}
                onRetry={refreshTransactions}
                categoriesLoading={categoriesLoading}
                categoriesError={categoriesError}
                onRetryCategories={refreshCategories}
                busy={transactionBusy}
                onSaveTransaction={saveTransaction}
                onDeleteTransaction={deleteTransaction}
              />
            }
          />
          <Route
            path="/transactions"
            element={<Navigate to="/transaction" replace />}
          />
          <Route
            path="/categories"
            element={
              <Categories
                categories={apiCategories}
                loading={categoriesLoading}
                apiError={categoriesError}
                onRetry={refreshCategories}
                onSaveCategory={saveCategory}
                onDeleteCategory={deleteCategory}
              />
            }
          />
          <Route
            path="/budgets"
            element={
              <Budgets
                key={restoreRevision}
                categories={apiCategories}
                categoriesLoading={categoriesLoading}
                categoriesError={categoriesError}
                onRetryCategories={refreshCategories}
              />
            }
          />
          <Route
            path="/reports"
            element={<Reports key={restoreRevision} />}
          />
          <Route
            path="/data"
            element={<Data onRestored={refreshAfterRestore} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
