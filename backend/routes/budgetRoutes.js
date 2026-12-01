const express = require("express");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");
const {
  getBudgets, createBudget, updateBudget, deleteBudget, validateBudget, handleBudgetError,
} = require("../controllers/budgetController");

const router = express.Router();
router.use(jwtAuthMiddleware);
router.get("/", getBudgets);
router.post("/", validateBudget, createBudget);
router.put("/:id", validateBudget, updateBudget);
router.delete("/:id", deleteBudget);
router.use(handleBudgetError);

module.exports = router;
