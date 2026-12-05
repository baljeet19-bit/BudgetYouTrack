const express = require("express");
const { jwtAuthMiddleware } = require("../middleware/authMiddleware");
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  validateCategory,
  handleCategoryError,
} = require("../controllers/categoryController");

/**
 * @openapi
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: List predefined categories and my categories
 *     responses:
 *       '200': { description: Categories ordered by name with a predefined flag }
 *       '401': { description: Missing, invalid or expired session cookie }
 *   post:
 *     tags: [Categories]
 *     summary: Add a category
 *     requestBody:
 *       $ref: '#/components/requestBodies/Category'
 *     responses:
 *       '201': { description: Category created }
 *       '400': { description: Invalid category name }
 *       '401': { description: Authentication required }
 *       '409': { description: Duplicate category name }
 * /api/categories/{id}:
 *   parameters:
 *     - { in: path, name: id, required: true, schema: { type: string } }
 *   put:
 *     tags: [Categories]
 *     summary: Rename a category
 *     requestBody:
 *       $ref: '#/components/requestBodies/Category'
 *     responses:
 *       '200': { description: Category updated }
 *       '400': { description: Invalid category name }
 *       '401': { description: Authentication required }
 *       '404': { description: Category not found }
 *       '409': { description: Duplicate category name }
 *   delete:
 *     tags: [Categories]
 *     summary: Delete an unused category
 *     responses:
 *       '200': { description: Category deleted }
 *       '401': { description: Authentication required }
 *       '404': { description: Category not found }
 *       '409': { description: Category is used by a transaction or budget }
 * components:
 *   requestBodies:
 *     Category:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, minLength: 1, maxLength: 255 }
 */
const router = express.Router();

router.get("/", jwtAuthMiddleware, getCategories);
router.post("/", jwtAuthMiddleware, validateCategory, createCategory);
router.put("/:id", jwtAuthMiddleware, validateCategory, updateCategory);
router.delete("/:id", jwtAuthMiddleware, deleteCategory);
router.use(handleCategoryError);

module.exports = router;
