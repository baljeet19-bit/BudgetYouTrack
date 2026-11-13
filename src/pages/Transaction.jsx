import { useState } from "react";
import TransactionList from "../components/TransactionList.jsx";
import AddTransaction from "../components/AddTransaction.jsx";

function Transaction({ transactions, categories, onSaveTransaction, onDeleteTransaction }) {
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [message, setMessage] = useState("");

  const deleteTransaction = (id) => {
    onDeleteTransaction(id);
    setMessage("");
    if (editingTransaction?.id === id) setEditingTransaction(null);
  };

  const saveTransaction = (transaction) => {
    onSaveTransaction(transaction);
    setMessage(editingTransaction ? "Transaction updated." : "");
    setEditingTransaction(null);
  };

  const editTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setMessage("");
    requestAnimationFrame(() => {
      document.getElementById("transaction-title")?.focus({ preventScroll: true });
      document.getElementById("transaction-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  return (
    <main className="page-container">
      <h1 className="page-title">Transactions</h1>
      <p className="mt-2 text-sm text-muted">Track your income and expenses in one place.</p>
      <div className="management-grid">
        <div>
          <AddTransaction
            key={editingTransaction?.id ?? "new-transaction"}
            categories={categories}
            onSaveTransaction={saveTransaction}
            editingTrans={editingTransaction}
            onCancelEdit={() => setEditingTransaction(null)}
          />
          <p role="status" className="mt-2 text-sm text-success">{message}</p>
        </div>
        <TransactionList
          transactions={transactions}
          categories={categories}
          onDeleteTransaction={deleteTransaction}
          onEditTransaction={editTransaction}
        />
      </div>
    </main>
  );
}

export default Transaction;
