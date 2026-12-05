const jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");
const { verifyCsrfToken } = require("./csrfProtection");

// Verify JWT token
const jwtAuthMiddleware = (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof decoded.sub !== "string" ||
      !/^[1-9]\d*$/.test(decoded.sub) ||
      !Number.isFinite(decoded.exp)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    req.user = {
      id: decoded.sub,
    };
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  return verifyCsrfToken(req, res, next);
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    {
      sub: String(userId),
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      jwtid: randomUUID(),
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    },
  );
};

module.exports = {
  jwtAuthMiddleware,
  generateToken,
};
