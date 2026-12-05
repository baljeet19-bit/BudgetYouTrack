const { createHmac, timingSafeEqual } = require("node:crypto");

const safeMethods = ["GET", "HEAD", "OPTIONS"];
const localSwaggerOrigin = process.env.NODE_ENV === "production"
  ? undefined
  : `http://localhost:${process.env.PORT || 3000}`;
const trustedOrigins = [
  process.env.CLIENT_URL,
  process.env.SWAGGER_URL || localSwaggerOrigin,
].filter(Boolean);

function createCsrfToken(sessionToken) {
  return createHmac("sha256", process.env.JWT_SECRET)
    .update("csrf:")
    .update(sessionToken)
    .digest("hex");
}

function verifyCsrfToken(req, res, next) {
  if (safeMethods.includes(req.method)) return next();

  const token = req.get("X-CSRF-Token") || "";
  if (/^[a-f0-9]{64}$/.test(token) && timingSafeEqual(
    Buffer.from(token, "hex"),
    Buffer.from(createCsrfToken(req.cookies.token), "hex"),
  )) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Invalid CSRF token",
  });
}

const csrfProtection = (req, res, next) => {
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (!trustedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: "Invalid request origin",
    });
  }

  next();
};

module.exports = { csrfProtection, trustedOrigins, createCsrfToken, verifyCsrfToken };
