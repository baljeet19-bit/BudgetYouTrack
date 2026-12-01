const express = require("express");

const { jwtAuthMiddleware } = require("../middleware/authMiddleware");

const { getProfile } = require("../controllers/userController");

const router = express.Router();

router.get("/me", jwtAuthMiddleware, getProfile);

module.exports = router;
