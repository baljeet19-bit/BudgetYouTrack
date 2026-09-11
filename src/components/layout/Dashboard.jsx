import expenses from "../../data/expanse";
import SummaryCard from "./SummaryCard";
import TransactionList from "../TransactionList";
const totalIncome = expenses
  .filter((item) => item.type == "income")
  .reduce((total, item) => total + item.amount, 0);

const totalExpanse = expenses
  .filter((item) => item.type === "expense")
  .reduce((total, item) => total + item.amount, 0);

const balance = totalIncome - totalExpanse;

function Dashboard() {
  return (
    <main className="container mx-auto">
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <SummaryCard
          title="Total Balance"
          amount={balance}
          icon="fa-solid fa-wallet"
          iconColor="text-brand"

        />

        <SummaryCard
          title="Total Income"
          amount={totalIncome}
          icon="fa-solid fa-arrow-trend-up"
          iconColor="text-brand"
        />

        <SummaryCard
          title="Total Expense"
          amount={totalExpanse}
          icon="fa-solid fa-arrow-trend-down"
          iconColor="text-brand"
        />
      </div>
      <TransactionList transactions={expenses}/>
    </main>
  );
}

export default Dashboard;
