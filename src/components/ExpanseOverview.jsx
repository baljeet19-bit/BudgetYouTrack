import React from "react";

const ExpanseOverview = ({ transactions }) => {
  const expanseTransactions = transactions.filter(
    (transaction) => transaction.type === "expense",
  );

  const categoryTotals = expanseTransactions.reduce((totals, transaction) => {
    if (!totals[transaction.category]) {
      totals[transaction.category] = 0;
    }

    totals[transaction.category] += transaction.amount;
    return totals;
  }, {});

  const categoryEntries = Object.entries(categoryTotals);

  const expanseTotals = expanseTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  return (
    <section className="glass-panel mt-8 mb-5 p-6">
      <h2 className="mb-6 text-xl font-bold">Expanse Overview</h2>
      <div className="space-y-5">
        {categoryEntries.map(([category, amount]) => {
          const percentage =
            expanseTotals > 0 ? (amount / expanseTotals) * 100 : 0;
          return (
            <div key={category}>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-medium">{category}</span>

                <span className="text-sm text-violet-200/65">₹{amount}</span>
              </div>

              <div className="h-3 overflow-hidden rounded-full border border-white/5 bg-black/30">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-300 shadow-[0_0_14px_rgba(167,139,250,0.5)]"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ExpanseOverview;
