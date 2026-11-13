import Navbar from "./components/layout/Navbar.jsx";
import Dashboard from "./components/layout/Dashboard.jsx";
import { Routes, Route, Navigate } from "react-router";
import Transaction from "./pages/Transaction.jsx";
import Budgets from "./pages/Budgets.jsx";
import Categories from "./pages/Categories.jsx";
import Reports from "./pages/Reports.jsx";
import Data from "./pages/Data.jsx";
import { useState } from "react";
import { categoryInUse, renameCategory } from "./utils/finance.js";
import { createSampleData } from "./data/defaultData.js";
import { downloadBackup } from "./data/backup.js";
import { removeRecord, restoreRecord } from "./data/undo.js";
import { useSavedData } from "./data/useSavedData.js";
import DataNotices from "./components/DataNotices.jsx";

export default function App() {
  const { data, issue, dirty, undo, revision, commit, retry, reloadSaved, keepCurrent, dismissUndo } = useSavedData();
  const [backupError, setBackupError] = useState("");
  const { transactions, categories, budgets } = data;

  function saveRecord(collection, record) {
    const records = data[collection];
    const updated = records.some((item) => item.id === record.id)
      ? records.map((item) => item.id === record.id ? record : item)
      : [record, ...records];
    commit({ ...data, [collection]: updated });
  }

  function deleteRecord(collection, id) {
    const result = removeRecord(data, collection, id);
    if (result) commit(result.data, { undo: result.undo });
  }

  function saveCategory(category) {
    const updated = categories.some((item) => item.id === category.id)
      ? renameCategory(data, category.id, category.name)
      : { ...data, categories: [...categories, category] };
    commit(updated);
  }

  function deleteCategory(category) {
    if (categoryInUse(data, category.name)) return "This category is being used by existing transactions or budgets.";
    commit({ ...data, categories: categories.filter((item) => item.id !== category.id) });
    return "";
  }

  function exportData() {
    try {
      downloadBackup(data);
      setBackupError("");
      return true;
    } catch {
      setBackupError("Could not download the backup. Please try again.");
      return false;
    }
  }

  function loadSamples() {
    if (!window.confirm("Replace your current records with sample data? Download a backup from Data first if you want to keep your records. Sample transactions are dated September 2026.")) return false;
    commit(createSampleData(), { replace: true });
    return true;
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-content">
        <DataNotices
          issue={issue}
          dirty={dirty}
          undo={undo}
          backupError={backupError}
          onRetry={retry}
          onReload={reloadSaved}
          onDownload={exportData}
          onKeep={() => { if (exportData()) keepCurrent(); }}
          onUndo={() => commit(restoreRecord(data, undo))}
          onDismiss={dismissUndo}
        />
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard transactions={transactions} budgets={budgets} onLoadSamples={loadSamples} />
            }
          />
          <Route
            path="/transaction"
            element={
              <Transaction
                key={revision}
                transactions={transactions}
                categories={categories}
                onSaveTransaction={(record) => saveRecord("transactions", record)}
                onDeleteTransaction={(id) => deleteRecord("transactions", id)}
              />
            }
          />
          <Route path="/transactions" element={<Navigate to="/transaction" replace />} />
          <Route path="/categories" element={<Categories key={revision} categories={categories} onSaveCategory={saveCategory} onDeleteCategory={deleteCategory} />} />
          <Route path="/budgets" element={<Budgets key={revision} categories={categories} budgets={budgets} transactions={transactions} onSaveBudget={(record) => saveRecord("budgets", record)} onDeleteBudget={(id) => deleteRecord("budgets", id)} />} />
          <Route path="/reports" element={<Reports transactions={transactions} />} />
          <Route path="/data" element={<Data onDownload={exportData} onRestore={(restored) => commit(restored, { replace: true })} onLoadSamples={loadSamples} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
