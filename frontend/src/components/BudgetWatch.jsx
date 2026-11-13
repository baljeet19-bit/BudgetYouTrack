import { Link } from "react-router";
import { formatCurrency, formatMonth } from "../utils/finance.js";

const statusStyle = {
  normal: { text: "text-success", fill: "bg-success" },
  warning: { text: "text-warning", fill: "bg-warning" },
  exceeded: { text: "text-danger", fill: "bg-danger" },
};

export default function BudgetWatch({ entries, month }) {
  return (
    <section aria-labelledby="budget-watch-heading">
      <h2 id="budget-watch-heading">Budget Watch</h2>
      <p className="mb-3 text-sm text-muted">{formatMonth(month)}</p>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">Set a budget for this month to track it here.</p>
      ) : (
        <ul className="space-y-3">
          {entries.map(({ budget, percentage, barPercentage, remaining, status }) => {
            const used = percentage.toLocaleString("en-IN", { maximumFractionDigits: 1 });
            const balance = remaining < 0
              ? `${formatCurrency(-remaining)} over budget`
              : `${formatCurrency(remaining)} left`;
            const style = statusStyle[status];

            return (
              <li key={budget.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <h3 className="font-semibold">{budget.category}</h3>
                  <span className={`text-sm tabular-nums ${style.text}`}>{used}% used</span>
                </div>
                <div className="progress-track mt-1" role="progressbar" aria-label={`${budget.category} budget used`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={barPercentage} aria-valuetext={`${used}% used, ${balance}`}>
                  <div className={`progress-fill ${style.fill}`} style={{ width: `${barPercentage}%` }} />
                </div>
                <p className={`mt-1 text-sm tabular-nums ${status === "exceeded" ? style.text : "text-muted"}`}>{balance}</p>
              </li>
            );
          })}
        </ul>
      )}
      <Link to="/budgets" className="control mt-3 px-3 text-sm">
        {entries.length ? "View budgets" : "Set a budget"}
        <i className="fa-solid fa-arrow-right" aria-hidden="true" />
      </Link>
    </section>
  );
}
