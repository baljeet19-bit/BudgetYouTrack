import expenses from "../../data/expanse";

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
        {/* Balance */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Balance</p>
          <h2 className="mt-2 text-3xl font-bold">₹{balance}</h2>
        </div>

        {/* Income */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Income</p>
          <h2 className="mt-2 text-3xl font-bold">₹{totalIncome}</h2>
        </div>

        {/* Expense */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Expense</p>
          <h2 className="mt-2 text-3xl font-bold">₹{totalExpanse}</h2>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
