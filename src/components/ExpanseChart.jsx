import {
  PieChart,
  Pie,
  Cell,
  Label,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { expenseByCategory, formatCurrency, transactionTotals } from "../utils/finance.js";

const COLORS = [
  "#ffdc62",
  "#363633",
  "#9aa88e",
  "#d6a77a",
  "#8e9da9",
  "#b49aa6",
];

function ExpenseChart({ transactions, emptyDescription = "Add an expense to see its category breakdown." }) {
  const chartData = expenseByCategory(transactions);

  const totalExpenses = transactionTotals(transactions).expense;

  return (
    <section
      className="panel mt-8 min-w-0 overflow-hidden p-5 sm:p-6"
      aria-labelledby="expense-chart-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="expense-chart-heading" className="chart-heading">
            Expense by Category
          </h2>
        </div>

        {chartData.length > 0 && (
          <div className="chart-total">
            <p className="text-xs text-muted">Total expenses</p>
            <p className="font-semibold text-ink tabular-nums">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="empty-state mt-6 flex min-h-64 flex-col items-center justify-center px-6 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-muted">
            <i className="fa-solid fa-chart-pie" aria-hidden="true"></i>
          </span>
          <p className="font-medium text-ink">No expense data yet</p>
          <p className="mt-1 text-sm text-muted">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div
          className="chart-viewport mt-4"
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
                cy="46%"
                innerRadius="48%"
                outerRadius="72%"
                paddingAngle={4}
                cornerRadius={6}
                stroke="#fffef8"
                strokeWidth={1}
                isAnimationActive={false}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.name}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
                <Label
                  value="Expenses"
                  position="center"
                  fill="#2e2e2c"
                  fontSize={13}
                />
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  formatCurrency(Number(value)),
                  name,
                ]}
                contentStyle={{
                  background: "#fffef8",
                  border: "1px solid #deded4",
                  borderRadius: "14px",
                  boxShadow: "0 8px 24px rgb(46 46 44 / 12%)",
                  color: "#2e2e2c",
                }}
                itemStyle={{ color: "#2e2e2c" }}
              />

              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={9}
                formatter={(value) => (
                  <span className="break-all text-xs text-muted sm:text-sm">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default ExpenseChart;
