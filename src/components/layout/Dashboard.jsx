import { useState } from "react";
import expenses from "../../data/expanse";
import SummaryCard from "./SummaryCard";
import TransactionList from "../TransactionList";
import AddTransaction from "../AddTransaction";

function Dashboard() {
  const [transactions, setTransactions] = useState(expenses);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpanse = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = totalIncome - totalExpanse;

  function handleAddTransaction(newTransaction) {
    setTransactions((prevTransaction) => [newTransaction, ...prevTransaction]);
  }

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

      <AddTransaction onAddTransaction={handleAddTransaction} />

      <TransactionList transactions={transactions} />
    </main>
  );
}

export default Dashboard;
