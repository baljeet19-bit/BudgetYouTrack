const Backup = require("../models/backupModel");

function validText(value) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 255;
}

function validAmount(amount) {
  return (typeof amount === "string" || typeof amount === "number")
    && /^\d{1,14}(\.\d{1,2})?$/.test(String(amount)) && Number(amount) > 0;
}

const validMonth = (month) => typeof month === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month);

function validDate(date) {
  if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function validBackup(backup) {
  if (backup?.version !== 1) return false;
  const { categories, transactions, budgets } = backup;
  if (![categories, transactions, budgets].every(Array.isArray)) return false;

  const names = new Set();
  const foldedNames = new Set();
  for (const category of categories) {
    const name = category?.name;
    if (typeof name !== "string" || !name || Array.from(name).length > 255
      || name !== name.trim() || foldedNames.has(name.toLowerCase())) return false;
    names.add(name);
    foldedNames.add(name.toLowerCase());
  }

  const ids = new Set();
  for (const record of transactions) {
    const id = record?.id;
    if ((!validText(id) && !Number.isSafeInteger(id)) || ids.has(String(id))
      || !validText(record.title) || !validAmount(record.amount) || !validDate(record.date)
      || !["income", "expense"].includes(record.type) || !names.has(record.category)) return false;
    ids.add(String(id));
  }

  return budgets.every((record) =>
    names.has(record?.category) && validMonth(record.month) && validAmount(record.amount),
  );
}

async function getBackup(req, res) {
  const backup = await Backup.getBackup(req.user.id);
  res.set("Cache-Control", "no-store").attachment("budgetyoutrack-backup.json").json(backup);
}

async function restoreBackup(req, res) {
  if (!validBackup(req.body)) {
    return res.status(400).json({ message: "Choose a valid BudgetYouTrack backup with supported amounts, dates, and categories." });
  }

  const added = await Backup.restoreBackup(req.user.id, req.body);
  if (!added) return res.status(401).json({ message: "Sign in to an active account to restore a backup." });
  res.json({ success: true, data: added });
}

module.exports = { getBackup, restoreBackup };
