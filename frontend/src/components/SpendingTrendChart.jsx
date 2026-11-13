import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency, formatMonth, monthlySpendingTrend } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

const shortMonth = new Intl.DateTimeFormat("en-IN", { month: "short" });
const compactAmount = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const formatTick = (month) => shortMonth.format(new Date(`${month}-01T12:00:00`));

export default function SpendingTrendChart({ transactions }) {
  const data = monthlySpendingTrend(transactions);

  return (
    <section aria-labelledby="spending-trend-heading">
      <h2 id="spending-trend-heading" className="mb-2">Spending Trend</h2>
      {data.length === 0 ? (
        <EmptyState title="No expenses yet" description="Add an expense to see how your spending changes over time." icon="fa-chart-line" />
      ) : (
        <>
          <p className="text-sm text-muted">{formatMonth(data[0].month)} to {formatMonth(data.at(-1).month)}</p>
          <div className="chart-viewport">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart data={data} accessibilityLayer title="Monthly expenses" margin={{ top: 12, right: 14, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--color-track)" vertical={false} />
                <XAxis dataKey="month" tickFormatter={formatTick} stroke="var(--color-muted)" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis width={52} tickFormatter={(value) => compactAmount.format(value)} stroke="var(--color-muted)" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={formatMonth}
                  formatter={(value) => [formatCurrency(Number(value)), "Expenses"]}
                  contentStyle={{ background: "var(--color-canvas)", border: "1px solid var(--color-line)", borderRadius: 12 }}
                  itemStyle={{ color: "var(--color-ink)" }}
                  labelStyle={{ color: "var(--color-ink)" }}
                />
                <Line type="linear" dataKey="amount" stroke="var(--chart-clay)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
