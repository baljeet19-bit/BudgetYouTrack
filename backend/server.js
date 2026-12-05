require("dotenv").config();
const dashboardRoutes = require("./routes/dashboardRoutes");
const express = require("express");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const reportRoutes = require("./routes/reportRoutes");
const backupRoutes = require("./routes/backupRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const helmet = require("helmet");
const app = express();
const PORT = process.env.PORT || 3000;
const { apiLimiter, authLimiter } = require("./middleware/rateLimiter");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { csrfProtection, trustedOrigins } = require("./middleware/csrfProtection");

app.use(cookieParser());

app.use(
  cors({
    origin: trustedOrigins,

    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
    credentials: true,
  }),
);
app.use(helmet());

// Middleware
app.use("/api", apiLimiter);
app.use("/api", csrfProtection);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/backups", backupRoutes);
app.use(
  express.json({
    limit: "100kb",
  }),
);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: { withCredentials: true },
}));

// Default route
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);

// Handle undefined routes
app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
  }
  if (error.type === "entity.too.large") {
    return res
      .status(413)
      .json({ success: false, message: "The request is too large." });
  }

  console.error(error.code || error.name);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// Start server
const startServer = async () => {
  try {
    await db.query("SELECT 1");

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
