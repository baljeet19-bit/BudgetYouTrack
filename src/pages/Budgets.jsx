import { useState } from "react";
import { currentMonth, formatMonth, isValidMonth } from "../utils/finance.js";
import BudgetForm from "../components/BudgetForm.jsx";
import BudgetCard from "../components/BudgetCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { usePagination } from "../components/usePagination.js";

function Budgets({ categories, budgets, transactions, onSaveBudget, onDeleteBudget }) {
  const [month, setMonth] = useState(currentMonth);
  const [editingBudget, setEditingBudget] = useState(null);
  const [message, setMessage] = useState("");
  const visibleBudgets = budgets.filter((budget) => budget.month === month)
    .sort((a, b) => a.category.localeCompare(b.category));
  const { itemsOnPage, ...pagination } = usePagination(visibleBudgets, 2, month);

  const saveBudget = (budget) => {
    onSaveBudget(budget);
    setMessage(editingBudget ? "Budget updated." : "Budget added.");
    setMonth(budget.month);
    setEditingBudget(null);
  };

  const editBudget = (budget) => {
    setEditingBudget(budget);
    setMessage("");
    requestAnimationFrame(() => {
      document.getElementById("budget-category")?.focus({ preventScroll: true });
      document.getElementById("budget-category")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const deleteBudget = (id) => {
    onDeleteBudget(id);
    setMessage("");
    if (editingBudget?.id === id) setEditingBudget(null);
  };

  return (
    <main className="page-container">
      <h1 className="page-title">Budgets</h1>
      <p className="mt-2 text-sm text-muted">Set monthly limits and see your spending update as you track expenses.</p>
      <div className="management-grid">
        <div>
          <BudgetForm key={editingBudget?.id ?? `new-${month}`} categories={categories} budgets={budgets} editingBudget={editingBudget} month={month} onSave={saveBudget} onCancel={() => setEditingBudget(null)} />
          <p role="status" className="mt-2 text-sm text-success">{message}</p>
        </div>
        <section aria-label="Monthly Budgets">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div><h2 className="text-xl font-semibold">Monthly Budgets</h2><p className="mt-1 text-sm text-muted">{isValidMonth(month) ? formatMonth(month) : "Choose a month"}</p></div>
            <div className="min-w-0 w-full sm:w-auto">
              <label htmlFor="budgets-view-month" className="mb-1 block text-sm text-muted">View Month</label>
              <input id="budgets-view-month" type="month" value={month} className="control w-full min-w-0 px-3 py-2" onChange={(event) => { setMonth(event.target.value); setEditingBudget(null); setMessage(""); }} />
            </div>
          </div>
          {visibleBudgets.length === 0 ? <EmptyState title={budgets.length === 0 ? "No budgets yet" : "No budgets for this month"} description="Add a category budget above, or choose a different month to view existing budgets." icon="fa-wallet" /> : (
            <div className="grid grid-cols-1 gap-(--page-space) sm:grid-cols-2">{itemsOnPage.map((budget) => <BudgetCard key={budget.id} budget={budget} transactions={transactions} onEdit={editBudget} onDelete={deleteBudget} />)}</div>
          )}
          <Pagination label="Monthly budgets pagination" {...pagination} />
        </section>
      </div>
    </main>
  );
}

export default Budgets;
