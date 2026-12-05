import api from "../api/axiosInstance.js";
import { downloadFile } from "../utils/downloadFile.js";

export async function downloadBackup() {
  const { data } = await api.get("/backups");
  const file = new Blob([JSON.stringify(data)], { type: "application/json" });
  downloadFile(file, "budgetyoutrack-backup.json");
}

export async function restoreBackup(backup) {
  const { data } = await api.post("/backups", backup, { timeout: 60000 });
  return data.data;
}
