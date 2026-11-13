import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatCurrency } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

export default function IncomeExpenseChart({ income, expense, count }) {
  const chartData = [{ name: "Income", amount: income }, { name: "Expense", amount: expense }];
  return (
    <section className="panel panel-padding" aria-label="Income vs Expense">
      <h2 className="mb-3 text-xl font-semibold">Income vs Expense</h2>
      {count === 0 ? <EmptyState title="No transactions this month" description="Choose a month with transactions to compare income and expenses." icon="fa-chart-column" /> : (
        <div className="chart-viewport" role="img" aria-label={`Income ${formatCurrency(income)} and expenses ${formatCurrency(expense)}`}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={chartData} accessibilityLayer margin={{ top: 10, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="var(--color-track)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-muted)" tickLine={false} axisLine={false} />
              <YAxis width={60} stroke="var(--color-muted)" tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value)} />
              <Tooltip
                cursor={{ fill: "var(--color-track)" }}
                formatter={(value) => [formatCurrency(Number(value)), "Amount"]}
                contentStyle={{ background: "var(--color-canvas)", border: "1px solid var(--color-line)", borderRadius: 12, boxShadow: "var(--panel-shadow)" }}
                itemStyle={{ color: "var(--color-ink)" }}
                labelStyle={{ color: "var(--color-ink)" }}
              />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={80} isAnimationActive={false}>
                <Cell fill="var(--chart-sage)" /><Cell fill="var(--chart-clay)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
