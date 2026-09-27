import { useState } from "react";

import TransactionList from "../components/TransactionList";
import AddTransaction from "../components/AddTransaction";

function Transaction({ transactions, setTransactions }) {
  const [editingTransaction, setEditingTransaction] = useState(null);

  const addTransaction = (transaction) => {
    setTransactions((currentTransactions) => [
      transaction,
      ...currentTransactions,
    ]);
  };

  const deleteTransaction = (id) => {
    setTransactions((currentTransactions) =>
      currentTransactions.filter((transaction) => transaction.id !== id),
    );

    if (editingTransaction?.id === id) {
      setEditingTransaction(null);
    }
  };

  const updateTransaction = (updatedTransaction) => {
    setTransactions((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction,
      ),
    );

    setEditingTransaction(null);
  };

  const editTransaction = (transaction) => {
    setEditingTransaction(transaction);
    requestAnimationFrame(() => {
      document
        .querySelector("#transaction-title")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const cancelEdit = () => {
    setEditingTransaction(null);
  };

  return (
    <main className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold">Transactions</h1>

      <AddTransaction
        key={editingTransaction?.id ?? "new-transaction"}
        onAddTransaction={addTransaction}
        editingTrans={editingTransaction}
        onUpdateTransaction={updateTransaction}
        onCancelEdit={cancelEdit}
      />

      <TransactionList
        transactions={transactions}
        onDeleteTransaction={deleteTransaction}
        onEditTransaction={editTransaction}
      />
    </main>
  );
}

export default Transaction;
