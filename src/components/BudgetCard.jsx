import { budgetProgress, formatCurrency, formatMonth } from "../utils/finance.js";

const statuses = {
  normal: { label: "On track", text: "text-success", bar: "bg-success", border: "border-success/25", icon: "fa-circle-check" },
  warning: { label: "Near limit", text: "text-warning", bar: "bg-warning", border: "border-warning/30", icon: "fa-triangle-exclamation" },
  exceeded: { label: "Budget exceeded", text: "text-danger", bar: "bg-danger", border: "border-danger/30", icon: "fa-circle-exclamation" },
};

export default function BudgetCard({ budget, transactions, onEdit, onDelete }) {
  const progress = budgetProgress(budget, transactions);
  const style = statuses[progress.status];
  const percentage = progress.percentage.toLocaleString("en-IN", { maximumFractionDigits: 1 });
  return (
    <article className={`panel panel-padding ${style.border}`} aria-label={`${budget.category} budget for ${formatMonth(budget.month)}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><h3 className="break-words text-lg font-bold">{budget.category}</h3><p className="mt-1 text-sm text-muted">{formatMonth(budget.month)}</p></div>
        <div className="flex shrink-0 gap-1">
          <button type="button" className="icon-button text-muted hover:bg-accent-soft" onClick={() => onEdit(budget)} aria-label={`Edit ${budget.category} budget`}><i className="fa-solid fa-pen" aria-hidden="true"></i></button>
          <button type="button" className="icon-button text-danger hover:bg-danger/10" onClick={() => onDelete(budget.id)} aria-label={`Delete ${budget.category} budget`}><i className="fa-solid fa-trash" aria-hidden="true"></i></button>
        </div>
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Monthly Budget</dt><dd className="break-words font-semibold tabular-nums">{formatCurrency(budget.amount)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Spent</dt><dd className="break-words font-semibold tabular-nums">{formatCurrency(progress.spent)}</dd></div>
        <div className="flex flex-wrap justify-between gap-2"><dt className="text-muted">Remaining</dt><dd className={`break-words font-semibold tabular-nums ${progress.remaining < 0 ? "text-danger" : "text-ink"}`}>{formatCurrency(progress.remaining)}</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm"><span className={style.text}><i className={`fa-solid ${style.icon} mr-2`} aria-hidden="true"></i>{style.label}</span><span className="tabular-nums">{percentage}% used</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full border border-line bg-track" role="progressbar" aria-label={`${budget.category} budget used`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.barPercentage} aria-valuetext={`${percentage}% used; ${style.label}`}>
        <div className={`h-full rounded-full transition-[width] ${style.bar}`} style={{ width: `${progress.barPercentage}%` }}></div>
      </div>
    </article>
  );
}
