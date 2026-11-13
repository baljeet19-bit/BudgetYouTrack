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
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h1 className="page-title">Reports</h1><p className="mt-2 text-sm text-muted">Your income and spending for {isValidMonth(month) ? formatMonth(month) : "the selected month"}.</p></div>
        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="report-month" className="mb-1 block text-sm text-muted">Report Month</label>
          <input id="report-month" type="month" className="control w-full min-w-0 px-3 py-2" value={month} onChange={(event) => setMonth(event.target.value)} />
        </div>
      </div>
      <div className="section-gap grid grid-cols-1 gap-(--page-space) min-[480px]:grid-cols-2 lg:grid-cols-4">
        <SummaryCard title="Total Income" amount={totals.income} icon="fa-solid fa-arrow-trend-up" iconColor="text-success" />
        <SummaryCard title="Total Expense" amount={totals.expense} icon="fa-solid fa-arrow-trend-down" iconColor="text-danger" />
        <SummaryCard title="Net Balance" amount={totals.balance} icon="fa-solid fa-wallet" iconColor="text-ink" />
        <SummaryCard title="Number of Transactions" amount={totals.count} monetary={false} icon="fa-solid fa-list" iconColor="text-muted" />
      </div>
      <div className="section-gap report-grid">
        <IncomeExpenseChart income={totals.income} expense={totals.expense} count={totals.count} />
        <ExpenseChart transactions={monthlyTransactions} period={month} emptyDescription="Choose a month with expenses to see its category breakdown." />
        <ExpenseOverview transactions={monthlyTransactions} period={month} />
      </div>
    </main>
  );
}

export default Reports;
