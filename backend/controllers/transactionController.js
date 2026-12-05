const Transaction = require("../models/transactionModel");
const { ensureCategory } = require("../models/categoryModel");

const validateTransaction = (body) => {
  const { title, amount, type, categoryId, date } = body || {};

  if (typeof title !== "string" || !title.trim() || title.trim().length > 255) {
    return "Valid transaction title is required";
  }

  if (
    !["string", "number"].includes(typeof amount) ||
    !/^\d{1,14}(\.\d{1,2})?$/.test(String(amount)) ||
    Number(amount) <= 0
  ) {
    return "Amount must be positive with up to two decimal places";
  }

  if (!["income", "expense"].includes(type)) {
    return "Type must be income or expense";
  }

  if (
    typeof categoryId !== "string" ||
    !categoryId.trim() ||
    categoryId.length > 255
  ) {
    return "Valid category ID is required";
  }

  if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) {
    return "Date must be in YYYY-MM-DD format";
  }

  const parsedDate = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return "Invalid transaction date";
  }

  return null;
};

//GET All transactions
const getTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const transactions = await Transaction.getTransactions(userId);
    return res.status(200).json({
      success: true,
      message: "Transactions fetched successfully",
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
};

//Fetch a single transaction — GET
const getTransactionById = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const transaction = await Transaction.getTransactionById(userId, id);

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
};

// Create transaction — POST

const createTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const validationError = validateTransaction(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (!(await ensureCategory(userId, req.body.categoryId))) {
      return res.status(400).json({ success: false, message: "Invalid category for this user" });
    }

    const transaction = await Transaction.createTransaction(userId, {
      ...req.body,
      title: req.body.title.trim(),
      amount: String(req.body.amount),
    });

    return res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "Invalid category or user",
      });
    }

    next(error);
  }
};

// Update transaction — PUT

const updateTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const validationError = validateTransaction(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (!(await ensureCategory(userId, req.body.categoryId))) {
      return res.status(400).json({ success: false, message: "Invalid category for this user" });
    }

    const affectedRows = await Transaction.updateTransaction(userId, id, {
      ...req.body,
      title: req.body.title.trim(),
      amount: String(req.body.amount),
    });

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    const transaction = await Transaction.getTransactionById(userId, id);

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      data: transaction,
    });
  } catch (error) {
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        success: false,
        message: "Invalid category or user",
      });
    }

    next(error);
  }
};

//Delete transaction — DELETE
const deleteTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const affectedRows = await Transaction.deleteTransaction(userId, id);

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
