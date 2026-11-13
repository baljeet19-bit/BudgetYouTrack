import SummaryCard from "./SummaryCard.jsx";
import TransactionList from "../TransactionList.jsx";
import ExpanseOverview from "../ExpanseOverview.jsx";
import ExpenseChart from "../ExpanseChart.jsx";
import { transactionTotals } from "../../utils/finance.js";

function Dashboard({ transactions, onLoadSamples }) {
  const totals = transactionTotals(transactions);
  return (
    <main className="page-container">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">A clear view of your money across all transactions.</p>
        </div>
        {transactions.length === 0 && (
          <button type="button" className="control rounded-xl px-4 py-2 text-sm" onClick={onLoadSamples}>Try sample data</button>
        )}
      </div>
      <div className="dashboard-metrics">
        <SummaryCard title="Total Balance" amount={totals.balance} icon="fa-solid fa-wallet" iconColor="text-ink" />
        <SummaryCard title="Total Income" amount={totals.income} icon="fa-solid fa-arrow-trend-up" iconColor="text-success" />
        <SummaryCard title="Total Expense" amount={totals.expense} icon="fa-solid fa-arrow-trend-down" iconColor="text-danger" />
      </div>
      <div className="dashboard-grid">
        <TransactionList transactions={transactions} readOnly limit={5} />
        <ExpenseChart transactions={transactions} />
        <ExpanseOverview transactions={transactions} />
      </div>
    </main>
  );
}

export default Dashboard;
