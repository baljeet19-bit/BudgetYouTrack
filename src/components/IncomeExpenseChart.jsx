import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatCurrency } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

export default function IncomeExpenseChart({ income, expense, count }) {
  const chartData = [{ name: "Income", amount: income }, { name: "Expense", amount: expense }];
  return (
    <section className="glass-panel mt-8 min-w-0 p-5 sm:p-6" aria-label="Income vs Expense">
      <h2 className="mb-6 text-xl font-bold">Income vs Expense</h2>
      {count === 0 ? <EmptyState title="No transactions this month" description="Choose a month with transactions to compare income and expenses." icon="fa-chart-column" /> : (
        <div className="h-[300px] w-full min-w-0 sm:h-[360px]" role="img" aria-label={`Income ${formatCurrency(income)} and expenses ${formatCurrency(expense)}`}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={chartData} accessibilityLayer margin={{ top: 10, right: 5, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="name" stroke="#c4b5fd" tickLine={false} axisLine={false} />
              <YAxis width={60} stroke="#a6a0bd" tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value)} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} formatter={(value) => [formatCurrency(Number(value)), "Amount"]} contentStyle={{ background: "#171522", border: "1px solid rgba(196,181,253,0.25)", borderRadius: 14 }} itemStyle={{ color: "#f4f1ff" }} labelStyle={{ color: "#ddd6fe" }} />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={80} isAnimationActive={false}>
                <Cell fill="#34d399" /><Cell fill="#9f3e47" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
