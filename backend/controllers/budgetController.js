const Budget = require("../models/budgetModel");
const { ensureCategory } = require("../models/categoryModel");

const validMonth = (month) =>
  typeof month === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month);

const fail = (res, status, message) => res.status(status).json({ success: false, message });

const validateBudget = async (req, res, next) => {
  const { categoryId, month, amount } = req.body || {};
  if (typeof categoryId !== "string" || !categoryId.trim() || categoryId.length > 255) {
    return fail(res, 400, "Valid category ID is required");
  }
  if (!validMonth(month)) return fail(res, 400, "Month must be in YYYY-MM format");
  if (typeof amount !== "string" || !/^\d{1,14}(\.\d{1,2})?$/.test(amount) || !/[1-9]/.test(amount)) {
    return fail(res, 400, "Amount must be a positive decimal string with up to two decimal places");
  }
  if (!(await ensureCategory(req.user.id, categoryId))) {
    return fail(res, 400, "Invalid category for this user");
  }
  next();
};

const getBudgets = async (req, res) => {
  const { month } = req.query;
  if (!validMonth(month)) return fail(res, 400, "Month must be in YYYY-MM format");
  const data = await Budget.getBudgets(req.user.id, month + "-01");
  return res.json({ success: true, message: "Budgets fetched successfully", data });
};

const createBudget = async (req, res) => {
  const id = await Budget.createBudget(req.user.id, req.body);
  return res.status(201).json({ success: true, message: "Budget created successfully", data: { id } });
};

const updateBudget = async (req, res) => {
  const { id } = req.params;
  const affected = await Budget.updateBudget(req.user.id, id, req.body);
  if (!affected) return fail(res, 404, "Budget not found");
  return res.json({ success: true, message: "Budget updated successfully", data: { id } });
};

const deleteBudget = async (req, res) => {
  const affected = await Budget.deleteBudget(req.user.id, req.params.id);
  if (!affected) return fail(res, 404, "Budget not found");
  return res.json({ success: true, message: "Budget deleted successfully" });
};

const handleBudgetError = (error, req, res, next) => {
  if (error.code === "ER_DUP_ENTRY") return fail(res, 409, "Budget already exists for this category and month");
  if (error.code === "ER_NO_REFERENCED_ROW_2") return fail(res, 400, "Invalid category for this user");
  next(error);
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget, validateBudget, handleBudgetError };
