import { useState } from "react";
import { currentMonth, formatMonth, isValidMonth } from "../utils/finance.js";
import BudgetForm from "../components/BudgetForm.jsx";
import BudgetCard from "../components/BudgetCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { usePagination } from "../components/usePagination.js";
import FieldError from "../components/FieldError.jsx";
import ApiStatus from "../components/ApiStatus.jsx";
import { deleteBudget, getBudgets, saveBudget } from "../services/budgetService.js";
import { useApiQuery } from "../services/useApiQuery.js";

function Budgets({ categories, categoriesLoading, categoriesError, onRetryCategories }) {
  const [month, setMonth] = useState(currentMonth);
  const [editingBudget, setEditingBudget] = useState(null);
  const [message, setMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [busy, setBusy] = useState(false);
  const validMonth = isValidMonth(month) && month >= "1000-01";
  const query = useApiQuery(getBudgets, validMonth ? month : null);
  const budgets = query.data ?? [];
  const { itemsOnPage, ...pagination } = usePagination(budgets, 2, month);

  const onSave = async (id, budget) => {
    setBusy(true);
    setMessage("");
    setDeleteError("");
    try {
      await saveBudget(id, budget);
      setMessage(id ? "Budget updated." : "Budget added.");
      setMonth(budget.month);
      setEditingBudget(null);
      query.reload();
    } finally {
      setBusy(false);
    }
  };

  const editBudget = (budget) => {
    setEditingBudget(budget);
    setMessage("");
    requestAnimationFrame(() => {
      document.getElementById("budget-category")?.focus({ preventScroll: true });
      document.getElementById("budget-category")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const onDelete = async (id) => {
    setBusy(true);
    setMessage("");
    setDeleteError("");
    try {
      await deleteBudget(id);
      if (editingBudget?.id === id) setEditingBudget(null);
      setMessage("Budget deleted.");
      query.reload();
    } catch (error) {
      setDeleteError(error.response?.data?.message || "Could not delete the budget.");
    } finally {
      setBusy(false);
    }
  };

  const categoriesReady = !categoriesLoading && !categoriesError;
  return (
    <main className="page-container">
      <h1 className="page-title">Budgets</h1>
      <p className="mt-2 text-sm text-muted">Set monthly limits and see your spending update as you track expenses.</p>
      <div className="management-grid">
        <div>
          <BudgetForm key={editingBudget?.id ?? `new-${month}`} categories={categories} budgets={budgets} editingBudget={editingBudget} month={month} onSave={onSave} onCancel={() => setEditingBudget(null)} disabled={busy || !categoriesReady || query.loading || Boolean(query.error)} categoriesReady={categoriesReady} />
          <ApiStatus query={{ loading: categoriesLoading, error: categoriesError, reload: onRetryCategories }} label="categories" />
          <p role="status" className="mt-2 text-sm text-success">{message}</p>
        </div>
        <section aria-label="Monthly Budgets">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="text-xl font-semibold">Monthly Budgets</h2><p className="mt-1 text-sm text-muted">{validMonth ? formatMonth(month) : "Choose a month"}</p></div>
            <div className="min-w-0 w-full sm:w-auto">
              <label htmlFor="budgets-view-month" className="mb-1 block text-sm text-muted">View Month</label>
              <input id="budgets-view-month" type="month" min="1000-01" max="9999-12" value={month} disabled={busy} className="control w-full min-w-0 px-3 py-2" onChange={(event) => { setMonth(event.target.value); setEditingBudget(null); setMessage(""); setDeleteError(""); }} />
            </div>
          </div>
          <FieldError message={deleteError} />
          <ApiStatus query={query} label="budgets" />
          {query.data && (budgets.length === 0 ? <EmptyState title="No budgets for this month" description="Set a category budget or choose a different month." icon="fa-wallet" /> : (
            <div className="grid grid-cols-1 gap-(--page-space) sm:grid-cols-2">{itemsOnPage.map((budget) => <BudgetCard key={budget.id} budget={budget} busy={busy} onEdit={editBudget} onDelete={onDelete} />)}</div>
          ))}
          <Pagination label="Monthly budgets pagination" {...pagination} />
        </section>
      </div>
    </main>
  );
}

export default Budgets;
