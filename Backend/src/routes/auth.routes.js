const { Router } = require("express");
const { asyncHandler } = require("../utils/async-handler");
const authController = require("../controllers/auth.controller");

const authRouter = Router();

authRouter.post("/register", asyncHandler(authController.register));

authRouter.post("/login", asyncHandler(authController.login));

module.exports = { authRouter };
