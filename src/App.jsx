import Navbar from "./components/layout/Navbar.jsx";
import Dashboard from "./components/layout/Dashboard.jsx";
import { Routes, Route } from "react-router";
import Transaction from "./pages/Transaction.jsx";
import Budgets from "./pages/Budgets.jsx";
import Categories from "./pages/Categories.jsx";
import Reports from "./pages/Reports.jsx";
import { useState } from "react";
import expenses from "./data/expanse.js";

export default function App() {
  const [transactions, setTransactions] = useState(expenses);

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <Dashboard
              transactions={transactions}
              setTransactions={setTransactions}
            />
          }
        />
        <Route
          path="/transactions"
          element={
            <Transaction
              transactions={transactions}
              setTransactions={setTransactions}
            />
          }
        />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </div>
  );
}
