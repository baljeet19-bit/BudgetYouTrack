import { useState } from "react";
import { Link } from "react-router";
import {
  filterTransactions,
  formatCurrency,
  formatDate,
  formatMonth,
  sortTransactions,
} from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";
import { Pagination } from "./Pagination.jsx";
import { usePagination } from "./usePagination.js";

function TransactionList({
  transactions,
  categories = [],
  onDeleteTransaction,
  onEditTransaction,
  readOnly = false,
  limit = 5,
  busy = false,
}) {
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("all");
  const months = [
    ...new Set(transactions.map((transaction) => transaction.date.slice(0, 7))),
  ]
    .sort()
    .reverse();
  // Avoid stale filters when their category or last matching month disappears.
  const selectedCategory = categories.find(
    (category) => String(category.id) === categoryFilter,
  );
  const selectedMonth = months.includes(monthFilter) ? monthFilter : "all";
  const visible = readOnly
    ? sortTransactions(transactions).slice(0, limit)
    : filterTransactions(transactions, {
        type: filter,
        category: selectedCategory?.name ?? null,
        month: selectedMonth,
      });
  const { itemsOnPage, ...pagination } = usePagination(
    visible,
    readOnly ? limit : 5,
    JSON.stringify([filter, selectedCategory?.id, selectedMonth]),
  );

  return (
    <section
      className="transaction-panel panel text-ink"
      aria-label={readOnly ? "Recent Transactions" : "All Transactions"}
    >
      <div className="panel-padding flex flex-wrap items-center justify-between gap-2 border-b border-line">
        <h2 className="text-xl font-semibold">
          {readOnly ? "Recent Transactions" : "All Transactions"}
        </h2>
        {readOnly ? (
          <Link
            to="/transaction"
            className="control px-4 py-2 text-sm font-semibold"
          >
            View All{" "}
            <i className="fa-solid fa-arrow-right ml-2" aria-hidden="true"></i>
          </Link>
        ) : (
          <div className="transaction-filters grid w-full min-w-0 grid-cols-1 gap-2 min-[480px]:grid-cols-3">
            <select
              aria-label="Filter transactions by type"
              className="control w-full min-w-0 px-3 py-2 text-sm"
              onChange={(event) => setFilter(event.target.value)}
              value={filter}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              aria-label="Filter transactions by category"
              value={selectedCategory?.id ?? ""}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="control w-full min-w-0 px-3 py-2 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter transactions by month"
              value={selectedMonth}
              onChange={(event) => setMonthFilter(event.target.value)}
              className="control w-full min-w-0 px-3 py-2 text-sm"
            >
              <option value="all">All Months</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {visible.length === 0 ? (
        <div className="panel-padding">
          <EmptyState
            title={
              transactions.length === 0
                ? "No transactions yet"
                : "No transactions match your filters"
            }
            description={
              transactions.length === 0
                ? "Add your first income or expense to start tracking."
                : "Try another type, category, or month."
            }
          >
            {!readOnly && transactions.length > 0 && (
              <button
                type="button"
                className="control px-4 py-2 text-sm"
                onClick={() => {
                  setFilter("all");
                  setCategoryFilter("");
                  setMonthFilter("all");
                }}
              >
                Clear filters
              </button>
            )}
          </EmptyState>
        </div>
      ) : (
        <div className="divide-y divide-line">
          {itemsOnPage.map((transaction) => (
            <div
              key={transaction.id}
              className={`transaction-row ${readOnly ? "transaction-row-readonly" : "transaction-row-editable"}`}
            >
              <div className="min-w-0">
                <h3 className="break-words font-semibold">
                  {transaction.title}
                </h3>
                <p className="break-words text-sm text-muted">
                  {transaction.category}
                </p>
              </div>
              <div className="min-w-0 text-right">
                <p
                  className={`break-words font-semibold tabular-nums ${transaction.type === "income" ? "text-success" : "text-danger"}`}
                >
                  {transaction.type === "income" ? "+" : "−"}
                  {formatCurrency(transaction.amount)}
                </p>
                <span className="text-xs capitalize text-muted">
                  {transaction.type}
                </span>
              </div>
              <p className="text-sm text-muted sm:text-right">
                {formatDate(transaction.date)}
              </p>
              {!readOnly && (
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(transaction.id)}
                    className="icon-button text-danger hover:bg-danger/10"
                    aria-label={`Delete ${transaction.title}`}
                    title="Delete Transaction"
                    disabled={busy}
                  >
                    <i className="fa-solid fa-trash" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditTransaction(transaction)}
                    className="icon-button text-muted hover:bg-accent-soft"
                    aria-label={`Edit ${transaction.title}`}
                    title="Edit Transaction"
                    disabled={busy}
                  >
                    <i className="fa-solid fa-pen" aria-hidden="true"></i>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {!readOnly && (
        <Pagination label="Transactions pagination" {...pagination} />
      )}
    </section>
  );
}

export default TransactionList;
