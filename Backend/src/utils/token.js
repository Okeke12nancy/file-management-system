const crypto = require("crypto");

function generateToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function sha256Hash(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

module.exports = { generateToken, sha256Hash };
