import { formatCurrency } from "../../utils/finance.js";

const SummaryCard = ({ title, amount, icon, iconColor, monetary = true }) => {
  return (
    <div className="glass-panel flex min-w-0 items-center justify-between gap-3 p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30 hover:shadow-[0_24px_55px_rgba(0,0,0,0.38)] sm:p-6">
      <div className="min-w-0">
        <p className="text-sm text-violet-200/70">{title}</p>
        <h2 className="mt-2 break-words text-2xl font-bold text-white tabular-nums sm:text-3xl">{monetary ? formatCurrency(amount) : amount.toLocaleString("en-IN")}</h2>
      </div>
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-400/10 text-2xl ${iconColor}`}>
        <i className={icon} aria-hidden="true"></i>
      </div>
    </div>
  );
};

export default SummaryCard;
