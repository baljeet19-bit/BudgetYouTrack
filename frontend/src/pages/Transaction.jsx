import TransactionList from "../components/TransactionList.jsx";
import AddTransaction from "../components/AddTransaction.jsx";
import FieldError from "../components/FieldError.jsx";
import { useState } from "react";

function Transaction({
  transactions,
  categories,
  loading,
  apiError,
  onRetry,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  busy,
  onSaveTransaction,
  onDeleteTransaction,
}) {
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [message, setMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const deleteTransaction = async (id) => {
    setMessage("");
    setDeleteError("");
    try {
      await onDeleteTransaction(id);
      setMessage("Transaction deleted.");
      if (editingTransaction?.id === id) setEditingTransaction(null);
    } catch (error) {
      setDeleteError(error.response?.data?.message || "Failed to delete transaction.");
    }
  };

  const saveTransaction = async (transaction) => {
    setMessage("");
    await onSaveTransaction(editingTransaction?.id, transaction);
    setMessage(editingTransaction ? "Transaction updated." : "Transaction added.");
    setEditingTransaction(null);
  };

  const editTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setMessage("");
    requestAnimationFrame(() => {
      document
        .getElementById("transaction-title")
        ?.focus({ preventScroll: true });
      document
        .getElementById("transaction-title")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };
  return (
    <main className="page-container">
      <h1 className="page-title">Transactions</h1>
      <p className="mt-2 text-sm text-muted">
        Track your income and expenses in one place.
      </p>
      <div className="management-grid">
        <div>
          <AddTransaction
            key={editingTransaction?.id ?? "new-transaction"}
            categories={categories}
            onSaveTransaction={saveTransaction}
            editingTrans={editingTransaction}
            onCancelEdit={() => setEditingTransaction(null)}
            disabled={busy || loading || Boolean(apiError) || categoriesLoading || Boolean(categoriesError)}
            categoriesLoading={categoriesLoading}
            categoriesError={categoriesError}
            onRetryCategories={onRetryCategories}
          />
          <p role="status" className="mt-2 text-sm text-success">
            {message}
          </p>
        </div>
        <div>
          <FieldError message={deleteError} />
          {loading ? (
            <p role="status" className="panel panel-padding">Loading transactions…</p>
          ) : apiError ? (
            <div className="panel panel-padding">
              <FieldError message={apiError} />
              <button type="button" className="control mt-3 px-4 py-2" onClick={onRetry}>
                Try again
              </button>
            </div>
          ) : (
            <TransactionList
              transactions={transactions}
              categories={categories}
              onDeleteTransaction={deleteTransaction}
              onEditTransaction={editTransaction}
              busy={busy}
            />
          )}
        </div>
      </div>
    </main>
  );
}

export default Transaction;
