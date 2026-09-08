import expenses from "../../data/expanse";

function Dashboard() {
  return (
    <main className="container mx-auto">
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Balance */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Balance</p>
          <h2 className="mt-2 text-3xl font-bold">₹45,000</h2>
        </div>

        {/* Income */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Income</p>
          <h2 className="mt-2 text-3xl font-bold">₹60,000</h2>
        </div>

        {/* Expense */}
        <div className="rounded-lg bg-surface p-6 shadow text-center">
          <p className="text-gray-500">Total Expense</p>
          <h2 className="mt-2 text-3xl font-bold">₹15,000</h2>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
