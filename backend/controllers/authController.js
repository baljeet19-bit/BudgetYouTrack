const bcrypt = require("bcrypt");
const { scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const { createUser, findUserByEmail } = require("../models/userModel");
const { generateToken } = require("../middleware/authMiddleware");
const cookieOptions = require("../config/cookie");
const { createCsrfToken } = require("../middleware/csrfProtection");
const SALT_ROUNDS = 12;
const deriveKey = promisify(scrypt);
const INVALID_CREDENTIALS = {
  success: false,
  message: "Invalid email or password",
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD_RE =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,30}$/u;

//Register
async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  const displayName = typeof name === "string" ? name.trim() : null;
  if (name != null && (!displayName || Array.from(displayName).length > 255)) {
    return res.status(400).json({ error: "Name must be 1–255 characters" });
  }

  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  if (normalizedEmail.length > 254 || !EMAIL_RE.test(normalizedEmail)) {
    return res.status(400).json({ error: "Enter a valid email address" });
  }

  if (typeof password !== "string" || !STRONG_PASSWORD_RE.test(password)) {
    return res.status(400).json({
      error:
        "Password must be 8–30 characters with an uppercase letter, a lowercase letter, a number, and a symbol",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res
      .status(400)
      .json({ error: "Password must fit within 72 UTF-8 bytes" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await createUser(normalizedEmail, passwordHash, displayName);

    return res.status(201).json(user);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Email is already registered" });
    }
    console.error("Registration failed");
    return res.status(500).json({ error: "Unable to register account" });
  }
}

async function matchesPassword(password, hash) {
  if (!hash.startsWith("scrypt$")) {
    return Buffer.byteLength(password) <= 72 && bcrypt.compare(password, hash);
  }

  // Earlier registrations stored scrypt parameters, salt and key in this format.
  const legacy = /^scrypt\$32768\$8\$3\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(
    hash,
  );
  if (!legacy) return false;
  const key = await deriveKey(password, Buffer.from(legacy[1], "hex"), 64, {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024,
  });
  return timingSafeEqual(key, Buffer.from(legacy[2], "hex"));
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password input",
      });
    }

    const user = await findUserByEmail(email.trim().toLowerCase());

    if (!user || !(await matchesPassword(password, user.password_hash))) {
      return res.status(401).json(INVALID_CREDENTIALS);
    }

    const token = generateToken(user.id);
    res.cookie("token", token, {
      ...cookieOptions,
      maxAge: 60 * 60 * 1000,
    });

    return res.set("Cache-Control", "no-store").status(200).json({
      success: true,
      message: "Login successful",
      data: {
        csrfToken: createCsrfToken(token),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error.code || error.name);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

module.exports = { register, login, logout };
