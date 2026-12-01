const Report = require("../models/reportModel");

const validateMonth = (req, res, next) => {
  const { month } = req.query;
  if (typeof month !== "string" || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)) {
    return res.status(400).json({ success: false, message: "Month must be in YYYY-MM format" });
  }
  next();
};

const getMonthly = async (req, res) => {
  const data = await Report.getMonthly(req.user.id, req.query.month);
  res.json({ success: true, message: "Monthly report fetched successfully", data });
};

const getCategoryWise = async (req, res) => {
  const data = await Report.getCategoryWise(req.user.id, req.query.month);
  res.json({ success: true, message: "Category report fetched successfully", data });
};

function csvText(value) {
  // Quoting alone does not stop spreadsheets from evaluating a formula.
  const unsafe = /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(value) || /^[ \t]*[\t\r\n]/.test(value);
  const text = unsafe ? "'" + value : value;
  return '"' + text.replaceAll('"', '""') + '"';
}

const exportCsv = async (req, res) => {
  const { month } = req.query;
  const rows = await Report.getExportRows(req.user.id, month);
  const lines = ["Title,Amount,Type,Category,Date"];
  for (const { title, amount, type, category, date } of rows) {
    lines.push([csvText(title), amount, type, csvText(category), date].join(","));
  }
  res.attachment(`report-${month}.csv`).type("text/csv").send(lines.join("\r\n") + "\r\n");
};

module.exports = { validateMonth, getMonthly, getCategoryWise, exportCsv };
