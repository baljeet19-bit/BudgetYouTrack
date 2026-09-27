import React from "react";

const SummaryCard = ({ title, amount, icon, iconColor }) => {
  return (
    <div className="glass-panel flex items-center justify-between p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30 hover:shadow-[0_24px_55px_rgba(0,0,0,0.38)]">
      <div>
        <p className="text-sm text-violet-200/70">{title}</p>

        <h2 className="mt-2 text-3xl font-bold text-white">₹{amount}</h2>
      </div>
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-400/10 text-2xl ${iconColor}`}>
        <i className={icon} aria-hidden="true"></i>
      </div>
    </div>
  );
};

export default SummaryCard;
