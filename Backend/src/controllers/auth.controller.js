const { z } = require("zod");

/** @type {import("../services/auth.service")} */
const authService = require("../services/auth.service");

const authSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

class AuthController {
  async register(req, res) {
    const input = authSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(result);
  }

  async login(req, res) {
    const input = authSchema.parse(req.body);
    const result = await authService.login(input);
    res.json(result);
  }
}

module.exports = new AuthController();
