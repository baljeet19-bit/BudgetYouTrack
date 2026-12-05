import { useState } from "react";
import { currentMonth, formatMonth, isValidMonth } from "../utils/finance.js";
import SummaryCard from "../components/layout/SummaryCard.jsx";
import ExpenseOverview from "../components/ExpanseOverview.jsx";
import ExpenseChart from "../components/ExpanseChart.jsx";
import IncomeExpenseChart from "../components/IncomeExpenseChart.jsx";
import ApiStatus from "../components/ApiStatus.jsx";
import FieldError from "../components/FieldError.jsx";
import { downloadReport, getReport } from "../services/reportService.js";
import { useApiQuery } from "../services/useApiQuery.js";

function Reports() {
  const [month, setMonth] = useState(currentMonth);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const validMonth = isValidMonth(month) && month >= "1000-01";
  const query = useApiQuery(getReport, validMonth ? month : null);
  const { monthly, categories } = query.data ?? {};

  async function exportCsv() {
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadReport(month);
    } catch {
      setDownloadError("Could not download the report. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="page-container">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h1 className="page-title">Reports</h1><p className="mt-2 text-sm text-muted">{validMonth ? `Your income and spending for ${formatMonth(month)}.` : "Choose a report month."}</p></div>
        <div className="w-full min-w-0 sm:w-auto">
          <label htmlFor="report-month" className="mb-1 block text-sm text-muted">Report Month</label>
          <input id="report-month" type="month" min="1000-01" max="9999-12" className="control w-full min-w-0 px-3 py-2" value={month} disabled={downloading} onChange={(event) => { setMonth(event.target.value); setDownloadError(""); }} />
        </div>
        <button className="control px-4 py-2" type="button" onClick={exportCsv} disabled={!query.data || downloading}>
          {downloading ? "Downloading…" : "Download CSV"}
        </button>
      </div>
      <FieldError message={downloadError} />
      <ApiStatus query={query} label="report" />
      {monthly && (
        <>
          <div className="section-gap grid grid-cols-1 gap-(--page-space) min-[480px]:grid-cols-2 lg:grid-cols-4">
            <SummaryCard title="Total Income" amount={monthly.totalIncome} icon="fa-solid fa-arrow-trend-up" iconColor="text-success" />
            <SummaryCard title="Total Expense" amount={monthly.totalExpenses} icon="fa-solid fa-arrow-trend-down" iconColor="text-danger" />
            <SummaryCard title="Net Balance" amount={monthly.netSavings} icon="fa-solid fa-wallet" iconColor="text-ink" />
            <SummaryCard title="Number of Transactions" amount={Number(monthly.totalTransactions)} monetary={false} icon="fa-solid fa-list" iconColor="text-muted" />
          </div>
          <div className="section-gap report-grid">
            <IncomeExpenseChart income={Number(monthly.totalIncome)} expense={Number(monthly.totalExpenses)} count={Number(monthly.totalTransactions)} />
            <ExpenseChart categories={categories} totalExpenses={monthly.totalExpenses} period={month} emptyDescription="Choose a month with expenses to see its category breakdown." />
            <ExpenseOverview categories={categories} total={monthly.totalExpenses} period={month} />
          </div>
        </>
      )}
    </main>
  );
}

export default Reports;
