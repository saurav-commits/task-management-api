const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const env = require("../config/env");

function generateAccessToken({ userId, orgId, role }) {
  return jwt.sign(
    {
      userId,
      orgId,
      role,
    },
    env.jwtAccessSecret,
    {
      expiresIn: env.jwtAccessExpiresIn,
    }
  );
}

function generateRefreshToken() {
  return crypto.randomBytes(64).toString("hex");
}

function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
};