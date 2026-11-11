import SummaryCard from "./SummaryCard.jsx";
import TransactionList from "../TransactionList.jsx";
import ExpanseOverview from "../ExpanseOverview.jsx";
import ExpenseChart from "../ExpanseChart.jsx";
import { transactionTotals } from "../../utils/finance.js";

function Dashboard({ transactions, onLoadSamples }) {
  const totals = transactionTotals(transactions);
  return (
    <main className="page-container">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-sm text-violet-200/60">A clear view of your money across all transactions.</p>
      {transactions.length === 0 && (
        <button type="button" className="glass-control mt-4 rounded-xl px-4 py-2 text-sm" onClick={onLoadSamples}>Try sample data</button>
      )}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard title="Total Balance" amount={totals.balance} icon="fa-solid fa-wallet" iconColor="text-brand" />
        <SummaryCard title="Total Income" amount={totals.income} icon="fa-solid fa-arrow-trend-up" iconColor="text-emerald-400" />
        <SummaryCard title="Total Expense" amount={totals.expense} icon="fa-solid fa-arrow-trend-down" iconColor="text-rose-400" />
      </div>
      <TransactionList transactions={transactions} readOnly limit={5} />
      <ExpenseChart transactions={transactions} />
      <ExpanseOverview transactions={transactions} />
    </main>
  );
}

export default Dashboard;
