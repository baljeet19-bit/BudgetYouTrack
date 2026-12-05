const Category = require("../models/categoryModel");

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

function validateCategory(req, res, next) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name || Array.from(name).length > 255) {
    return fail(res, 400, "Enter a category name of 1 to 255 characters.");
  }
  req.body.name = name;
  next();
}

async function getCategories(req, res) {
  const data = await Category.getCategories(req.user.id);
  return res.json({
    success: true,
    message: "Categories fetched successfully",
    data,
  });
}

async function createCategory(req, res) {
  const data = await Category.createCategory(req.user.id, req.body.name);
  return res.status(201).json({ success: true, message: "Category added.", data });
}

async function updateCategory(req, res) {
  const data = await Category.updateCategory(req.user.id, req.params.id, req.body.name);
  if (!data) return fail(res, 404, "Category not found.");
  return res.json({ success: true, message: "Category updated.", data });
}

const inUseMessage = "This category is being used by existing transactions or budgets.";

async function deleteCategory(req, res) {
  const result = await Category.deleteCategory(req.user.id, req.params.id);
  if (result === "missing") return fail(res, 404, "Category not found.");
  if (result === "in-use") return fail(res, 409, inUseMessage);
  return res.json({ success: true, message: "Category deleted." });
}

function handleCategoryError(error, req, res, next) {
  if (error.code === "ER_DUP_ENTRY") {
    return fail(res, 409, "A category with this name already exists.");
  }
  if (error.code === "ER_ROW_IS_REFERENCED_2") return fail(res, 409, inUseMessage);
  next(error);
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  validateCategory,
  handleCategoryError,
};
