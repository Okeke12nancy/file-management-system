const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { AppError } = require("../utils/app-error");

function requireAuth(req, _res, next) {
  const header = req.header("Authorization");

  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError(401, "Missing Authorization header", "AUTH_REQUIRED");
  }

  const token = header.replace("Bearer ", "");

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
    };
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token", "INVALID_TOKEN");
  }
}

module.exports = { requireAuth };
