import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency, formatMonth } from "../utils/finance.js";
import EmptyState from "./EmptyState.jsx";

const shortMonth = new Intl.DateTimeFormat("en-IN", { month: "short" });
const compactAmount = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const formatTick = (month) => shortMonth.format(new Date(`${month}-01T12:00:00`));

export default function MonthlyCashFlowChart({ data, net = false, embedded = false }) {
  const title = net ? "Monthly Net Cash Flow" : "Monthly Income vs Expenses";
  const headingId = net ? "monthly-net-cash-flow" : "monthly-income-expenses";

  return (
    <section className={embedded ? undefined : "panel panel-padding"} aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {data.length === 0 ? (
        <div className="mt-2">
          <EmptyState title="No transactions yet" description="Add a transaction to see your monthly cash flow." icon="fa-chart-column" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
            <p>{formatMonth(data[0].month)} to {formatMonth(data.at(-1).month)}</p>
            {net ? <p>Income minus expenses</p> : (
              <ul className="flex flex-wrap gap-x-3" aria-label="Chart legend">
                <li><span className="mr-1 inline-block size-2 rounded-full bg-(--chart-sage)" aria-hidden="true" />Income</li>
                <li><span className="mr-1 inline-block size-2 rounded-full bg-(--chart-clay)" aria-hidden="true" />Expenses</li>
              </ul>
            )}
          </div>
          <div className="chart-viewport">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={data} title={title} accessibilityLayer margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="var(--color-track)" vertical={false} />
                <XAxis dataKey="month" tickFormatter={formatTick} stroke="var(--color-muted)" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis width={52} tickFormatter={(value) => compactAmount.format(value)} stroke="var(--color-muted)" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={formatMonth}
                  formatter={(value) => formatCurrency(Number(value))}
                  cursor={{ fill: "var(--color-track)" }}
                  contentStyle={{ background: "var(--color-canvas)", border: "1px solid var(--color-line)", borderRadius: 12 }}
                  itemStyle={{ color: "var(--color-ink)" }}
                  labelStyle={{ color: "var(--color-ink)" }}
                />
                {net ? (
                  <>
                    <ReferenceLine y={0} stroke="var(--color-muted)" />
                    <Bar dataKey="net" name="Net cash flow" maxBarSize={36} isAnimationActive={false}>
                      {data.map(({ month, net: amount }) => (
                        <Cell key={month} fill={amount < 0 ? "var(--chart-clay)" : "var(--chart-sage)"} />
                      ))}
                    </Bar>
                  </>
                ) : (
                  <>
                    <Bar dataKey="income" name="Income" fill="var(--chart-sage)" maxBarSize={24} isAnimationActive={false} />
                    <Bar dataKey="expense" name="Expenses" fill="var(--chart-clay)" maxBarSize={24} isAnimationActive={false} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
