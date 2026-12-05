import { useState } from "react";
import FieldError from "../components/FieldError.jsx";
import { downloadBackup, restoreBackup } from "../services/backupService.js";

const count = (total, label, plural = label + "s") => `${total} ${total === 1 ? label : plural}`;
const backupLimit = 10 * 1024 * 1024;
const collections = ["categories", "transactions", "budgets"];

export default function Data({ onRestored }) {
  const [pending, setPending] = useState(null);
  const [operation, setOperation] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function readBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPending(null);
    setMessage("");
    setError("");
    if (file.size > backupLimit) {
      setError("Choose a backup file no larger than 10 MB.");
      return;
    }
    setOperation("Reading backup…");
    try {
      const backup = JSON.parse(await file.text());
      if (backup?.version !== 1 || !collections.every((name) => Array.isArray(backup[name]))) {
        setError("Choose a valid BudgetYouTrack backup.");
        return;
      }
      setPending(backup);
    } catch {
      setError("Could not read this backup. Choose a valid JSON file.");
    } finally {
      setOperation("");
    }
  }

  async function download() {
    setOperation("Preparing backup…");
    setError("");
    setMessage("");
    try {
      await downloadBackup();
    } catch (error) {
      setError(error.response?.data?.message || "Could not download the backup.");
    } finally {
      setOperation("");
    }
  }

  async function restore() {
    setOperation("Restoring backup…");
    setError("");
    setMessage("");
    try {
      const { categories, transactions, budgets } = await restoreBackup(pending);
      setPending(null);
      setMessage(`Added ${count(categories, "category", "categories")}, ${count(transactions, "transaction")}, and ${count(budgets, "budget")}.`);
      onRestored();
    } catch (error) {
      setError(error.response?.data?.message || "Could not confirm the restore. You can retry this backup.");
    } finally {
      setOperation("");
    }
  }

  return (
    <main className="page-container">
      <h1 className="page-title">Data</h1>
      <section className="panel panel-padding mt-4" aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="text-xl font-semibold">Account backup and restore</h2>
        <p className="mt-2 text-sm text-muted">Download your categories, transactions, and budgets as a JSON file.</p>
        <button type="button" className="primary-button mt-3 px-4 py-2" onClick={download} disabled={Boolean(operation)}>Download backup</button>

        <label className="mt-4 block font-semibold" htmlFor="backup-file">Restore a backup</label>
        <p className="mt-1 text-sm text-muted">Import a BudgetYouTrack backup up to 10 MB. The restore adds records to your signed-in account and skips existing matches.</p>
        <input id="backup-file" className="control mt-2 block w-full max-w-md p-2" type="file" accept=".json,application/json" onChange={readBackup} disabled={Boolean(operation)} />
        {pending && (
          <div className="mt-3 rounded-xl border border-line p-4" role="group" aria-label="Confirm backup restore">
            <p>This file contains {count(pending.categories.length, "category", "categories")}, {count(pending.transactions.length, "transaction")}, and {count(pending.budgets.length, "budget")}.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="primary-button px-4 py-2" onClick={restore} disabled={Boolean(operation)}>Restore into my account</button>
              <button type="button" className="control px-4 py-2" onClick={() => { setPending(null); setError(""); }} disabled={Boolean(operation)}>Cancel</button>
            </div>
          </div>
        )}
        <FieldError message={error} />
        <p role="status" className="mt-2 text-sm">{operation || message}</p>
      </section>
    </main>
  );
}
