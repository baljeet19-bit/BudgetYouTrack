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
  "#9f3e47",
  "#3b82f6",
  "#c084fc",
  "#22d3ee",
  "#a78bfa",
  "#6366f1",
];

function ExpenseChart({ transactions, emptyDescription = "Add an expense to see its category breakdown." }) {
  const chartData = expenseByCategory(transactions);

  const totalExpenses = transactionTotals(transactions).expense;

  return (
    <section
      className="glass-panel mt-8 min-w-0 overflow-hidden p-5 sm:p-6"
      aria-labelledby="expense-chart-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-xs font-medium tracking-[0.18em] text-violet-300/70 uppercase">
            Spending breakdown
          </p>
          <h2 id="expense-chart-heading" className="text-xl font-bold">
            Expense by Category
          </h2>
        </div>

        {chartData.length > 0 && (
          <div className="rounded-2xl border border-violet-300/15 bg-violet-400/10 px-4 py-2 text-right">
            <p className="text-xs text-violet-200/60">Total expenses</p>
            <p className="font-semibold text-violet-100 tabular-nums">
              {formatCurrency(totalExpenses)}
            </p>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/10 px-6 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-400/10 text-violet-300">
            <i className="fa-solid fa-chart-pie" aria-hidden="true"></i>
          </span>
          <p className="font-medium text-violet-100">No expense data yet</p>
          <p className="mt-1 text-sm text-violet-200/55">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div
          className="mt-4 h-[300px] w-full sm:h-[360px]"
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
                stroke="rgba(255, 255, 255, 0.16)"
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
                  fill="#ddd6fe"
                  fontSize={13}
                />
              </Pie>

              <Tooltip
                formatter={(value, name) => [
                  formatCurrency(Number(value)),
                  name,
                ]}
                contentStyle={{
                  background: "rgba(15, 13, 25, 0.92)",
                  border: "1px solid rgba(196, 181, 253, 0.25)",
                  borderRadius: "14px",
                  boxShadow: "0 16px 36px rgba(0, 0, 0, 0.35)",
                  color: "#f4f1ff",
                }}
                itemStyle={{ color: "#ddd6fe" }}
              />

              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={9}
                formatter={(value) => (
                  <span className="break-all text-xs text-violet-200/70 sm:text-sm">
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
