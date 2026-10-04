import { useState } from "react";
import { currentMonth, formatMonth, isValidMonth } from "../utils/finance.js";
import BudgetForm from "../components/BudgetForm.jsx";
import BudgetCard from "../components/BudgetCard.jsx";
import EmptyState from "../components/EmptyState.jsx";

function Budgets({ categories, budgets, transactions, onSaveBudget, onDeleteBudget }) {
  const [month, setMonth] = useState(currentMonth);
  const [editingBudget, setEditingBudget] = useState(null);
  const [message, setMessage] = useState("");
  const visibleBudgets = budgets.filter((budget) => budget.month === month)
    .sort((a, b) => a.category.localeCompare(b.category));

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
    setMessage("Budget deleted.");
    if (editingBudget?.id === id) setEditingBudget(null);
  };

  return (
    <main className="page-container">
      <h1 className="text-2xl font-bold">Budgets</h1>
      <p className="mt-2 text-sm text-violet-200/60">Set monthly limits and see your spending update as you track expenses.</p>
      <BudgetForm key={editingBudget?.id ?? `new-${month}`} categories={categories} budgets={budgets} editingBudget={editingBudget} month={month} onSave={saveBudget} onCancel={() => setEditingBudget(null)} />
      <p role="status" className="mt-3 text-sm text-emerald-300">{message}</p>
      <section className="mt-8" aria-label="Monthly Budgets">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-xl font-bold">Monthly Budgets</h2><p className="mt-1 text-sm text-violet-200/60">{isValidMonth(month) ? formatMonth(month) : "Choose a month"}</p></div>
          <div className="min-w-0 w-full sm:w-auto">
            <label htmlFor="budgets-view-month" className="mb-2 block text-sm text-violet-200/70">View Month</label>
            <input id="budgets-view-month" type="month" value={month} className="glass-control w-full min-w-0 rounded-xl px-3 py-2" onChange={(event) => { setMonth(event.target.value); setEditingBudget(null); setMessage(""); }} />
          </div>
        </div>
        {visibleBudgets.length === 0 ? <EmptyState title={budgets.length === 0 ? "No budgets yet" : "No budgets for this month"} description="Add a category budget above, or choose a different month to view existing budgets." icon="fa-wallet" /> : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleBudgets.map((budget) => <BudgetCard key={budget.id} budget={budget} transactions={transactions} onEdit={editBudget} onDelete={deleteBudget} />)}</div>
        )}
      </section>
    </main>
  );
}

export default Budgets;
