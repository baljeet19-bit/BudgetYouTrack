const jwt = require("jsonwebtoken");

// Verify JWT token
const jwtAuthMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization;

  // Check authorization header
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Token is required",
    });
  }

  // Extract JWT token
  const token = match[1];

  try {
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // Validate token payload
    if (
      typeof decoded.sub !== "string" ||
      !/^[1-9]\d*$/.test(decoded.sub) ||
      typeof decoded.exp !== "number"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    // Store authenticated user ID
    req.user = {
      id: decoded.sub,
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please login again",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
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
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    },
  );
};

module.exports = {
  jwtAuthMiddleware,
  generateToken,
};
