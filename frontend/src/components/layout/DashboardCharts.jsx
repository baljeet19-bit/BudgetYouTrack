import { useState } from "react";
import ExpenseChart from "../ExpanseChart.jsx";
import IncomeExpenseChart from "../IncomeExpenseChart.jsx";
import SpendingTrendChart from "../SpendingTrendChart.jsx";
import MonthlyCashFlowChart from "../MonthlyCashFlowChart.jsx";

export default function DashboardCharts({ categories, totals, monthlyTotals, compactDesktop }) {
  const [selection, setSelection] = useState("category");
  const monthlyChart = selection === "monthly" || selection === "net";
  const chart = monthlyChart && !compactDesktop ? "category" : selection;

  return (
    <div className="dashboard-charts panel panel-padding">
      <div className="mb-2 flex items-center gap-2">
        <label htmlFor="dashboard-chart">Chart</label>
        <select id="dashboard-chart" className="control min-w-0 flex-1 px-2" value={chart} onChange={(event) => setSelection(event.target.value)}>
          <option value="category">By category</option>
          <option value="trend">Spending trend</option>
          <option value="cash-flow">Income vs expenses</option>
          {compactDesktop && <option value="monthly">Monthly income vs expenses</option>}
          {compactDesktop && <option value="net">Monthly net cash flow</option>}
        </select>
      </div>
      {chart === "category" && <ExpenseChart categories={categories} totalExpenses={totals.expense} embedded />}
      {chart === "trend" && <SpendingTrendChart data={monthlyTotals} />}
      {chart === "cash-flow" && <IncomeExpenseChart {...totals} embedded />}
      {chart === "monthly" && <MonthlyCashFlowChart data={monthlyTotals} embedded />}
      {chart === "net" && <MonthlyCashFlowChart data={monthlyTotals} net embedded />}
    </div>
  );
}
