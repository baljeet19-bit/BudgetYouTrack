import { useState } from "react";
import FieldError from "../components/FieldError.jsx";
import { decodeSnapshot } from "../data/storage.js";

const count = (items, label) => `${items.length} ${label}${items.length === 1 ? "" : "s"}`;

export default function Data({ onDownload, onRestore, onLoadSamples }) {
  const [pending, setPending] = useState(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function readBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setReading(true);
    setPending(null);
    setError("");
    setMessage("");
    try {
      const result = decodeSnapshot(await file.text());
      if (result.error) setError(result.error);
      else setPending(result.data);
    } catch {
      setError("Could not read this file. Choose another backup.");
    } finally {
      setReading(false);
    }
  }

  function restore() {
    onRestore(pending);
    setPending(null);
    setMessage("Backup restored.");
  }

  return (
    <main className="page-container">
      <h1 className="page-title">Data</h1>
      <p className="mt-2 text-sm text-muted">BudgetYouTrack saves records in this browser. Download a backup before clearing browser data or moving to another device.</p>

      <div className="management-grid data-grid">
        <section className="panel panel-padding" aria-labelledby="backup-heading">
          <h2 id="backup-heading" className="text-xl font-bold">Backup and restore</h2>
          <p className="mt-2 text-sm text-muted">Backup files contain your financial data. Keep them somewhere you trust.</p>
          <button type="button" className="primary-button mt-3 rounded-xl px-4 py-2" onClick={onDownload}>Download backup</button>

          <label className="mt-3 block font-medium" htmlFor="backup-file">Restore backup</label>
          <input id="backup-file" className="control mt-2 block w-full max-w-md rounded-xl p-2" type="file" accept=".json,application/json" onChange={readBackup} disabled={reading} />
          <FieldError message={error} />
          {pending && (
            <div className="mt-3 rounded-xl border border-line p-4" role="group" aria-label="Confirm backup restore">
              <p>This backup contains {count(pending.transactions, "transaction")}, {pending.categories.length} {pending.categories.length === 1 ? "category" : "categories"}, and {count(pending.budgets, "budget")}.</p>
              <p className="mt-2 text-sm text-muted">Restoring replaces your current records. Download a backup first if you want to keep them.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="primary-button rounded-xl px-4 py-2" onClick={restore}>Replace current data</button>
                <button type="button" className="control rounded-xl px-4 py-2" onClick={() => setPending(null)}>Cancel</button>
              </div>
            </div>
          )}
          <p role="status" className="mt-2 text-sm text-success">{reading ? "Reading backup…" : message}</p>
        </section>

        <section className="panel panel-padding" aria-labelledby="sample-heading">
          <h2 id="sample-heading" className="text-xl font-bold">Sample data</h2>
          <p className="mt-2 text-sm text-muted">Sample transactions are dated September 2026. Select that month in Reports to see them. Loading samples replaces your current records.</p>
          <button type="button" className="control mt-3 rounded-xl px-4 py-2" onClick={() => {
            if (!onLoadSamples()) return;
            setPending(null);
            setError("");
            setMessage("Sample data loaded. Open Reports and select September 2026.");
          }}>Try sample data</button>
        </section>
      </div>
    </main>
  );
}
