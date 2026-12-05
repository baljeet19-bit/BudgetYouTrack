const { findProfileById } = require("../models/userModel");
const { createCsrfToken } = require("../middleware/csrfProtection");

async function getProfile(req, res) {
  const user = await findProfileById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  return res.set("Cache-Control", "no-store").json({
    success: true,
    data: { user, csrfToken: createCsrfToken(req.cookies.token) },
  });
}

module.exports = { getProfile };
