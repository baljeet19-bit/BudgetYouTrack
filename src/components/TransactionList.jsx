import { useState } from "react";

const TransactionList = ({
  transactions,
  onDeleteTransaction,
  onEditTransaction,
}) => {
  const [filter, setFilter] = useState("all");

  const sortedTransactions = [...transactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  const filteredTransaction = sortedTransactions.filter((transaction) => {
    if (filter === "all") {
      return true;
    }
    return transaction.type === filter;
  });

  return (
    <section
      className="mt-8 overflow-hidden rounded-lg bg-surface text-brand shadow"
      aria-labelledby="transactions-heading mb-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 sm:px-6">
        <h2
          id="transactions-heading"
          className="text-xl font-bold sm:text-[22px]"
        >
          Recent Transactions
        </h2>

        <select
          aria-label="Filter transactions by type"
          className="rounded-lg border border-gray-300 bg-surface px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#9f3e47]"
          onChange={(e) => setFilter(e.target.value)}
          value={filter}
        >
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>
      <div className="divide-y divide-gray-200">
        {filteredTransaction.length === 0 && (
          <p className="p-6 text-center text-sm text-gray-500">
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
              <p className="break-words text-sm text-gray-500">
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
            <p className="text-sm whitespace-nowrap text-gray-500 sm:text-right">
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
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                aria-label={`Delete ${transaction.title}`}
                title="Delete Transaction"
              >
                <i className="fa-solid fa-trash" aria-hidden="true"></i>
              </button>

              <button
                type="button"
                onClick={() => onEditTransaction(transaction)}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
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
