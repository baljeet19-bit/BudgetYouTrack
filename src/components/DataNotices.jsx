import { Link } from "react-router";

const buttonStyle = "glass-control rounded-xl px-3 py-2 text-sm";

export default function DataNotices({ issue, dirty, undo, backupError, onRetry, onReload, onDownload, onKeep, onUndo, onDismiss }) {
  if (!issue && !undo && !backupError) return null;
  return (
    <aside className="page-container space-y-3 pb-0" aria-label="Data notices">
      {issue && (
        <div className="glass-panel border-amber-400/40 p-4">
          <p role="alert" className="text-sm text-amber-200">
            {dirty && "Unsaved changes. "}
            {issue.kind === "conflict"
              ? "Saved data changed in another tab. Automatic saving is paused."
              : issue.error}
            {issue.kind === "invalid" && " Saved data is protected. Restore a backup or load samples from Data to replace it."}
          </p>
          {issue.kind === "conflict" && issue.error && <p role="alert" className="mt-2 text-sm text-amber-200">{issue.error}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {issue.kind === "conflict" ? (
              <>
                <button type="button" className={buttonStyle} onClick={onReload}>Use saved version</button>
                <button type="button" className={buttonStyle} onClick={onKeep}>Download backup and keep this version</button>
              </>
            ) : (
              <>
                {issue.kind === "invalid"
                  ? <Link to="/data" className={buttonStyle}>Open Data</Link>
                  : <button type="button" className={buttonStyle} onClick={onRetry}>Retry</button>}
                <button type="button" className={buttonStyle} onClick={onDownload}>Download backup</button>
              </>
            )}
          </div>
        </div>
      )}
      {backupError && <p role="alert" className="text-sm text-rose-300">{backupError}</p>}
      {undo && (
        <div className="glass-panel flex flex-wrap items-center gap-3 p-4">
          <p role="status" className="text-sm text-emerald-300">{undo.collection === "transactions" ? "Transaction deleted." : "Budget deleted."}</p>
          <button type="button" className={buttonStyle} onClick={onUndo}>Undo</button>
          <button type="button" className={buttonStyle} onClick={onDismiss} aria-label="Dismiss undo notice">Dismiss</button>
        </div>
      )}
    </aside>
  );
}
