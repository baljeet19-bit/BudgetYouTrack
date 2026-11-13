import { expenseByCategory, formatCurrency, transactionTotals } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";
import { Pagination } from "./Pagination.jsx";
import { usePagination } from "./usePagination.js";

const ExpanseOverview = ({ transactions, period }) => {
  const categories = expenseByCategory(transactions);
  const total = transactionTotals(transactions).expense;
  const { itemsOnPage, ...pagination } = usePagination(categories, 5, period);
  return (
    <section className="panel panel-padding" aria-label="Expense Overview">
      <h2 className="mb-3 text-xl font-bold">Expense Overview</h2>
      {categories.length === 0 ? <EmptyState title="No category spending yet" description="Expenses appear here as you add them." icon="fa-chart-simple" /> : (
        <div className="space-y-3">
          {itemsOnPage.map(({ name, value }) => {
            const percentage = total > 0 ? (value / total) * 100 : 0;
            return (
              <div key={name}>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2">
                  <span className="min-w-0 break-words font-medium">{name}</span>
                  <span className="text-sm text-muted tabular-nums">{formatCurrency(value)} · {percentage.toFixed(1)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full border border-line bg-track" role="img" aria-label={`${name}: ${percentage.toFixed(1)}% of expenses`}>
                  <div className="h-full rounded-full bg-brand" style={{ width: `${percentage}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Pagination label="Expense overview pagination" {...pagination} />
    </section>
  );
};

export default ExpanseOverview;
