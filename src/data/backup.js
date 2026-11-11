import { encodeSnapshot } from "./storage.js";

export function downloadBackup(data) {
  const blob = new Blob([encodeSnapshot(data)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  const timestamp = new Date().toISOString().replaceAll(":", "-");
  link.download = `budgetyoutrack-backup-${timestamp}.json`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
