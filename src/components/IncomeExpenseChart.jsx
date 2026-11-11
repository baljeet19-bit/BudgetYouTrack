import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatCurrency } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

export default function IncomeExpenseChart({ income, expense, count }) {
  const chartData = [{ name: "Income", amount: income }, { name: "Expense", amount: expense }];
  return (
    <section className="panel mt-8 min-w-0 p-5 sm:p-6" aria-label="Income vs Expense">
      <h2 className="mb-6 text-xl font-bold">Income vs Expense</h2>
      {count === 0 ? <EmptyState title="No transactions this month" description="Choose a month with transactions to compare income and expenses." icon="fa-chart-column" /> : (
        <div className="chart-viewport" role="img" aria-label={`Income ${formatCurrency(income)} and expenses ${formatCurrency(expense)}`}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={chartData} accessibilityLayer margin={{ top: 10, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="#e7e7dd" vertical={false} />
              <XAxis dataKey="name" stroke="#64645e" tickLine={false} axisLine={false} />
              <YAxis width={60} stroke="#64645e" tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value)} />
              <Tooltip cursor={{ fill: "#f4f4ee" }} formatter={(value) => [formatCurrency(Number(value)), "Amount"]} contentStyle={{ background: "#fffef8", border: "1px solid #deded4", borderRadius: 14 }} itemStyle={{ color: "#2e2e2c" }} labelStyle={{ color: "#2e2e2c" }} />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={80} isAnimationActive={false}>
                <Cell fill="#9aa88e" /><Cell fill="#ffdc62" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
