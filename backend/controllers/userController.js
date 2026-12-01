const { findProfileById } = require("../models/userModel");

async function getProfile(req, res) {
  const user = await findProfileById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  return res.json({ success: true, data: { user } });
}

module.exports = { getProfile };
