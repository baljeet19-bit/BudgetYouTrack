const Dashboard = require("../models/dashboardModel");

// Get financial summary
const getSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const data = await Dashboard.getSummary(userId);

    return res.status(200).json({
      success: true,
      message: "Dashboard summary fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// Get recent transactions
const getRecentTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const data = await Dashboard.getRecentTransactions(userId);

    return res.status(200).json({
      success: true,
      message: "Recent transactions fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// Get category spending
const getCategorySpending = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const data = await Dashboard.getCategorySpending(userId);

    return res.status(200).json({
      success: true,
      message: "Category spending fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// Get monthly expense overview
const getExpenseOverview = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const data = await Dashboard.getExpenseOverview(userId);

    return res.status(200).json({
      success: true,
      message: "Expense overview fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummary,
  getRecentTransactions,
  getCategorySpending,
  getExpenseOverview,
};