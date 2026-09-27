import { useState } from "react";

const TransactionList = ({
  transactions,
  onDeleteTransaction,
  onEditTransaction,
}) => {
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");

  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  const filteredTransaction = sortedTransactions.filter((transaction) => {
    const matchesType = filter === "all" || transaction.type === filter;

    const matchesCategory =
      categoryFilter === "all" || transaction.category === categoryFilter;

    const matchesMonth =
      monthFilter === "all" || transaction.date.startsWith(monthFilter);

    return matchesType && matchesCategory && matchesMonth;
  });

  return (
    <section
      className="glass-panel mt-8 overflow-hidden text-violet-50"
      aria-labelledby="transactions-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-4 sm:px-6">
        <h2
          id="transactions-heading"
          className="text-xl font-bold sm:text-[22px]"
        >
          Recent Transactions
        </h2>

        <div className="grid w-full grid-cols-1 gap-2 min-[480px]:grid-cols-3 lg:w-auto">
          {/* Type */}
          <select
            aria-label="Filter transactions by type"
            className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm"
            onChange={(e) => setFilter(e.target.value)}
            value={filter}
          >
            <option value="all">All</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          {/* Category */}
          <select
            aria-label="Filter transactions by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm"
          >
            <option value="all">All Categories</option>
            <option value="Food">Food</option>
            <option value="Housing">Housing</option>
            <option value="Transport">Transport</option>
            <option value="Shopping">Shopping</option>
            <option value="Salary">Salary</option>
            <option value="Work">Work</option>
            <option value="Other">Other</option>
          </select>
          {/* Month */}
          <select
            aria-label="Filter transactions by month"
            value={monthFilter}
            onChange={(event) => setMonthFilter(event.target.value)}
            className="glass-control w-full min-w-0 rounded-xl px-3 py-2 text-sm"
          >
            <option value="all">All Months</option>
            <option value="2026-09">September 2026</option>
            <option value="2026-08">August 2026</option>
            <option value="2026-07">July 2026</option>
          </select>
        </div>
      </div>
      <div className="divide-y divide-white/10">
        {filteredTransaction.length === 0 && (
          <p className="p-6 text-center text-sm text-violet-200/60">
            No transactions found.
          </p>
        )}
        {filteredTransaction.map((transaction) => (
          <div
            key={transaction.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,auto)_9rem_5.5rem] sm:gap-x-6 sm:px-6"
          >
            <div className="min-w-0">
              <h3 className="break-words font-medium">{transaction.title}</h3>
              <p className="break-words text-sm text-violet-200/60">
                {transaction.category}
              </p>
            </div>

            <p
              className={
                transaction.type === "income"
                  ? "text-right font-semibold tabular-nums text-green-600"
                  : "text-right font-semibold tabular-nums text-red-500"
              }
            >
              {transaction.type === "income" ? "+" : "-"}₹{transaction.amount}
            </p>
            <p className="text-sm whitespace-nowrap text-violet-200/60 sm:text-right">
              {new Date(transaction.date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
            <div className="flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() => onDeleteTransaction(transaction.id)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-red-400 transition hover:bg-red-400/10 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                aria-label={`Delete ${transaction.title}`}
                title="Delete Transaction"
              >
                <i className="fa-solid fa-trash" aria-hidden="true"></i>
              </button>

              <button
                type="button"
                onClick={() => onEditTransaction(transaction)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-violet-300 transition hover:bg-violet-400/10 hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
                aria-label={`Edit ${transaction.title}`}
                title="Edit Transaction"
              >
                <i className="fa-solid fa-pen" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TransactionList;
