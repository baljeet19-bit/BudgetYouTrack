import React from "react";

const SummaryCard = ({ title, amount, icon, iconColor }) => {
  return (
    <div className="flex items-center justify-between rounded-lg bg-surface p-6 shadow transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div>
        <p className="text-primary">{title}</p>

        <h2 className="mt-2 text-3xl font-bold text-primary">₹{amount}</h2>
      </div>
      <div className={`text-3xl ${iconColor}`}>
        <i className={icon}></i>
      </div>
    </div>
  );
};

export default SummaryCard;
