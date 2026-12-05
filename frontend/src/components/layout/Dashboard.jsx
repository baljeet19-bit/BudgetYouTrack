import { useState, useSyncExternalStore } from "react";
import SummaryCard from "./SummaryCard.jsx";
import TransactionList from "../TransactionList.jsx";
import ExpanseOverview from "../ExpanseOverview.jsx";
import DashboardCharts from "./DashboardCharts.jsx";
import BudgetWatch from "../BudgetWatch.jsx";
import MonthlyCashFlowChart from "../MonthlyCashFlowChart.jsx";
import { budgetUsage, currentMonth } from "../../utils/finance.js";
import ApiStatus from "../ApiStatus.jsx";
import { getBudgets } from "../../services/budgetService.js";
import { getDashboard } from "../../services/dashboardService.js";
import { useApiQuery } from "../../services/useApiQuery.js";

const compactDesktopQuery = "(min-width: 1280px) and (height < 800px)";
const isCompactDesktop = () => window.matchMedia(compactDesktopQuery).matches;

function subscribeToDesktopSize(onChange) {
  const query = window.matchMedia(compactDesktopQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function Dashboard() {
  const [selectedView, setSelectedView] = useState(null);
  const compactDesktop = useSyncExternalStore(subscribeToDesktopSize, isCompactDesktop);
  const month = currentMonth();
  const query = useApiQuery(getDashboard, month);
  const budgetQuery = useApiQuery(getBudgets, month);
  const watchedBudgets = (budgetQuery.data ?? [])
    .map((budget) => ({ budget, ...budgetUsage(budget) }))
    .sort((a, b) => b.percentage - a.percentage || a.budget.category.localeCompare(b.budget.category))
    .slice(0, 3);
  const view = selectedView ?? (watchedBudgets.length ? "budgets" : "expenses");

  if (!query.data) {
    return (
      <main className="page-container">
        <h1 className="page-title">Dashboard</h1>
        <ApiStatus query={query} label="dashboard" />
      </main>
    );
  }

  const { totals, recent, categories, monthlyTotals } = query.data;
  return (
    <main className="page-container">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="mt-2 text-sm text-muted">A clear view of your money across all transactions.</p>
        </div>
      </div>
      <div className="dashboard-metrics">
        <SummaryCard title="Total Balance" amount={totals.balance} icon="fa-solid fa-wallet" iconColor="text-ink" />
        <SummaryCard title="Total Income" amount={totals.income} icon="fa-solid fa-arrow-trend-up" iconColor="text-success" />
        <SummaryCard title="Total Expense" amount={totals.expense} icon="fa-solid fa-arrow-trend-down" iconColor="text-danger" />
      </div>
      <div className="dashboard-grid">
        <TransactionList transactions={recent} readOnly limit={5} />
        <DashboardCharts categories={categories} totals={totals} monthlyTotals={monthlyTotals} compactDesktop={compactDesktop} />
        <div className="panel panel-padding">
          <div className="dashboard-view-switch mb-3" role="group" aria-label="Dashboard detail view">
            <button type="button" className="control px-2 text-sm" aria-pressed={view === "expenses"} aria-controls="dashboard-expense-overview" onClick={() => setSelectedView("expenses")}>Expenses</button>
            <button type="button" className="control px-2 text-sm" aria-pressed={view === "budgets"} aria-controls="dashboard-budget-watch" onClick={() => setSelectedView("budgets")}>Budget Watch</button>
          </div>
          <div id="dashboard-expense-overview" hidden={view !== "expenses"}>
            <ExpanseOverview categories={categories} total={totals.expense} className="" />
          </div>
          <div id="dashboard-budget-watch" hidden={view !== "budgets"}>
            <ApiStatus query={budgetQuery} label="budgets" />
            {budgetQuery.data && <BudgetWatch entries={watchedBudgets} month={month} />}
          </div>
        </div>
      </div>
      {!compactDesktop && (
        <div className="dashboard-monthly-charts section-gap grid grid-cols-1 gap-(--page-space) md:grid-cols-2">
          <MonthlyCashFlowChart data={monthlyTotals} />
          <MonthlyCashFlowChart data={monthlyTotals} net />
        </div>
      )}
    </main>
  );
}

export default Dashboard;
