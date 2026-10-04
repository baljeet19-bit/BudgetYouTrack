import { useState } from "react";
import { Link } from "react-router";
import { filterTransactions, formatCurrency, formatDate, formatMonth, sortTransactions } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

function TransactionList({ transactions, categories = [], onDeleteTransaction, onEditTransaction, readOnly = false, limit = 5 }) {
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const months = [...new Set(transactions.map((transaction) => transaction.date.slice(0, 7)))].sort().reverse();
  // Avoid stale filters when their category or last matching month disappears.
  const selectedCategory = categories.find((category) => String(category.id) === categoryFilter);
  const selectedMonth = months.includes(monthFilter) ? monthFilter : "all";
  const visible = readOnly ? sortTransactions(transactions).slice(0, limit) : filterTransactions(transactions, {
    type: filter, category: selectedCategory?.name ?? null, month: selectedMonth,
  });

  return (
    <section className="glass-panel mt-8 overflow-hidden text-violet-50" aria-label={readOnly ? "Recent Transactions" : "All Transactions"}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-4 sm:px-6">
        <h2 className="text-xl font-bold">{readOnly ? "Recent Transactions" : "All Transactions"}</h2>
        {readOnly ? <Link to="/transaction" className="glass-control rounded-xl px-4 py-2 text-sm font-medium">View All <i className="fa-solid fa-arrow-right ml-2" aria-hidden="true"></i></Link> : (
          <div className="grid w-full grid-cols-1 gap-2 min-[480px]:grid-cols-3 lg:w-auto">
            <select aria-label="Filter transactions by type" className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm" onChange={(event) => setFilter(event.target.value)} value={filter}>
              <option value="all">All</option><option value="income">Income</option><option value="expense">Expense</option>
            </select>
            <select aria-label="Filter transactions by category" value={selectedCategory?.id ?? ""} onChange={(event) => setCategoryFilter(event.target.value)} className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm">
              <option value="">All Categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <select aria-label="Filter transactions by month" value={selectedMonth} onChange={(event) => setMonthFilter(event.target.value)} className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm">
              <option value="all">All Months</option>
              {months.map((month) => <option key={month} value={month}>{formatMonth(month)}</option>)}
            </select>
          </div>
        )}
      </div>
      {visible.length === 0 ? <div className="p-4 sm:p-6"><EmptyState
        title={transactions.length === 0 ? "No transactions yet" : "No transactions match your filters"}
        description={transactions.length === 0 ? "Add your first income or expense to start tracking." : "Try another type, category, or month."}
      >
        {!readOnly && transactions.length > 0 && <button type="button" className="glass-control rounded-xl px-4 py-2 text-sm" onClick={() => { setFilter("all"); setCategoryFilter(""); setMonthFilter("all"); }}>Clear filters</button>}
      </EmptyState></div> : <div className="divide-y divide-white/10">
        {visible.map((transaction) => (
          <div key={transaction.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 p-4 sm:gap-x-5 sm:px-6 ${readOnly ? "sm:grid-cols-[minmax(0,1fr)_auto_auto]" : "md:grid-cols-[minmax(0,1fr)_auto_auto_5.5rem]"}`}>
            <div className="min-w-0"><h3 className="break-words font-medium">{transaction.title}</h3><p className="break-words text-sm text-violet-200/60">{transaction.category}</p></div>
            <div className="min-w-0 text-right">
              <p className={`break-words font-semibold tabular-nums ${transaction.type === "income" ? "text-emerald-400" : "text-rose-400"}`}>{transaction.type === "income" ? "+" : "−"}{formatCurrency(transaction.amount)}</p>
              <span className="text-xs capitalize text-violet-200/60">{transaction.type}</span>
            </div>
            <p className="text-sm text-violet-200/60 sm:text-right">{formatDate(transaction.date)}</p>
            {!readOnly && <div className="flex items-center justify-end gap-1">
              <button type="button" onClick={() => onDeleteTransaction(transaction.id)} className="icon-button text-rose-400 hover:bg-rose-400/10" aria-label={`Delete ${transaction.title}`} title="Delete Transaction"><i className="fa-solid fa-trash" aria-hidden="true"></i></button>
              <button type="button" onClick={() => onEditTransaction(transaction)} className="icon-button text-violet-300 hover:bg-violet-400/10" aria-label={`Edit ${transaction.title}`} title="Edit Transaction"><i className="fa-solid fa-pen" aria-hidden="true"></i></button>
            </div>}
          </div>
        ))}
      </div>}
    </section>
  );
}

export default TransactionList;
