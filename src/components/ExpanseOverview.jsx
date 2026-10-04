import { expenseByCategory, formatCurrency, transactionTotals } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

const ExpanseOverview = ({ transactions }) => {
  const categories = expenseByCategory(transactions);
  const total = transactionTotals(transactions).expense;
  return (
    <section className="glass-panel mt-8 mb-5 min-w-0 p-5 sm:p-6" aria-label="Expense Overview">
      <h2 className="mb-6 text-xl font-bold">Expense Overview</h2>
      {categories.length === 0 ? <EmptyState title="No category spending yet" description="Expenses appear here as you add them." icon="fa-chart-simple" /> : (
        <div className="space-y-5">
          {categories.map(({ name, value }) => {
            const percentage = total > 0 ? (value / total) * 100 : 0;
            return (
              <div key={name}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 break-words font-medium">{name}</span>
                  <span className="text-sm text-violet-200/65 tabular-nums">{formatCurrency(value)} · {percentage.toFixed(1)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full border border-white/5 bg-black/30" role="img" aria-label={`${name}: ${percentage.toFixed(1)}% of expenses`}>
                  <div className="h-full rounded-full bg-gradient-to-r from-brand to-violet-400" style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ExpanseOverview;
