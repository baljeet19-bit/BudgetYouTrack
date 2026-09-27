import { useState } from "react";
import SummaryCard from "./SummaryCard";
import TransactionList from "../TransactionList";
import ExpanseOverview from "../ExpanseOverview";
import ExpenseChart from "../ExpanseChart";

function Dashboard({ transactions, setTransactions }) {
  const [, setEditTrans] = useState(null);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpanse = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = totalIncome - totalExpanse;

  const deleteTransaction = (id) => {
    setTransactions((currentTransactions) =>
      currentTransactions.filter((transaction) => transaction.id !== id),
    );
  };

  const handleEditTrans = (transaction) => {
    setEditTrans(transaction);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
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
      <TransactionList
        onDeleteTransaction={deleteTransaction}
        transactions={transactions}
        onEditTransaction={handleEditTrans}
      />

      <ExpenseChart transactions={transactions}/>

      <ExpanseOverview transactions={transactions} />
    </main>
  );
}

export default Dashboard;
