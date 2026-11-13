import { formatCurrency } from "../../utils/finance.js";

const SummaryCard = ({ title, amount, icon, iconColor, monetary = true }) => (
  <div className="summary-card panel">
    <div className="summary-label">
      <p>{title}</p>
      <span className={`summary-icon ${iconColor}`}>
        <i className={icon} aria-hidden="true" />
      </span>
    </div>
    <p className="summary-amount">{monetary ? formatCurrency(amount) : amount.toLocaleString("en-IN")}</p>
  </div>
);

export default SummaryCard;
