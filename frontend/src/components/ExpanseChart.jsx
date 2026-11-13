import {
  PieChart,
  Pie,
  Cell,
  Label,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { expenseByCategory, formatCurrency, transactionTotals } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";
import { Pagination } from "./Pagination.jsx";
import { usePagination } from "./usePagination.js";

const COLORS = [
  "var(--chart-clay)",
  "var(--chart-sage)",
  "var(--chart-ochre)",
  "var(--chart-stone)",
  "var(--chart-rose)",
  "var(--chart-olive)",
];

function ExpenseChart({ transactions, period, embedded = false, emptyDescription = "Add an expense to see its category breakdown." }) {
  const chartData = expenseByCategory(transactions).map((entry, index) => ({
    ...entry,
    color: COLORS[index % COLORS.length],
  }));
  const { itemsOnPage, ...pagination } = usePagination(chartData, 5, period);

  const totalExpenses = transactionTotals(transactions).expense;

  return (
    <section
      className={embedded ? undefined : "panel panel-padding"}
      aria-labelledby="expense-chart-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="expense-chart-heading" className="chart-heading">
            Expense by Category
          </h2>
        </div>

        {chartData.length > 0 && (
          <div className="chart-total flex flex-wrap items-baseline gap-x-2">
            <p className="text-xs text-muted">Total expenses</p>
            <p className="font-semibold text-ink tabular-nums">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="mt-3">
          <EmptyState title="No expense data yet" description={emptyDescription} icon="fa-chart-pie" />
        </div>
      ) : <>
        <div
          className="chart-viewport"
          role="img"
          aria-label={`Expense distribution across ${chartData.length} categories, totaling ${formatCurrency(totalExpenses)}`}
        >
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart accessibilityLayer>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="48%"
                outerRadius="72%"
                paddingAngle={4}
                cornerRadius={6}
                stroke="var(--color-surface)"
                strokeWidth={1}
                isAnimationActive={false}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={`cell-${entry.name}`}
                    fill={entry.color}
                  />
                ))}
                <Label
                  value="Expenses"
                  position="center"
                  fill="var(--color-ink)"
                  fontSize={13}
                />
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  formatCurrency(Number(value)),
                  name,
                ]}
                contentStyle={{ background: "var(--color-canvas)", border: "1px solid var(--color-line)", borderRadius: 12, boxShadow: "var(--panel-shadow)" }}
                wrapperStyle={{ maxWidth: "100%" }}
                itemStyle={{ color: "var(--color-ink)", whiteSpace: "normal", overflowWrap: "anywhere" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="chart-legend" aria-label="Expense chart legend">
          {itemsOnPage.map(({ name, color }) => (
            <li key={name} className="flex min-w-0 items-baseline gap-2">
              <span className="inline-block size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
        <Pagination label="Expense chart legend pagination" {...pagination} />
      </>}
    </section>
  );
}

export default ExpenseChart;
