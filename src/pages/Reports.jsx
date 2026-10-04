import { useState } from "react";
import { currentMonth, formatMonth, isValidMonth, transactionTotals, transactionsForMonth } from "../utils/finance.js";
import SummaryCard from "../components/layout/SummaryCard.jsx";
import ExpenseOverview from "../components/ExpanseOverview.jsx";
import ExpenseChart from "../components/ExpanseChart.jsx";
import IncomeExpenseChart from "../components/IncomeExpenseChart.jsx";

function Reports({ transactions }) {
  const [month, setMonth] = useState(currentMonth);
  const monthlyTransactions = transactionsForMonth(transactions, month);
  const totals = transactionTotals(monthlyTransactions);
  return (
    <main className="page-container">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-bold">Reports</h1><p className="mt-2 text-sm text-violet-200/60">Your income and spending for {isValidMonth(month) ? formatMonth(month) : "the selected month"}.</p></div>
        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="report-month" className="mb-2 block text-sm text-violet-200/70">Report Month</label>
          <input id="report-month" type="month" className="glass-control w-full min-w-0 rounded-xl px-3 py-2" value={month} onChange={(event) => setMonth(event.target.value)} />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Income" amount={totals.income} icon="fa-solid fa-arrow-trend-up" iconColor="text-emerald-400" />
        <SummaryCard title="Total Expense" amount={totals.expense} icon="fa-solid fa-arrow-trend-down" iconColor="text-rose-400" />
        <SummaryCard title="Net Balance" amount={totals.balance} icon="fa-solid fa-wallet" iconColor="text-brand" />
        <SummaryCard title="Number of Transactions" amount={totals.count} monetary={false} icon="fa-solid fa-list" iconColor="text-violet-300" />
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-x-6 lg:grid-cols-2">
        <IncomeExpenseChart income={totals.income} expense={totals.expense} count={totals.count} />
        <ExpenseChart transactions={monthlyTransactions} emptyDescription="Choose a month with expenses to see its category breakdown." />
      </div>
      <ExpenseOverview transactions={monthlyTransactions} />
    </main>
  );
}

export default Reports;
