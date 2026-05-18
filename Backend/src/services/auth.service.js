const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { prisma } = require("../config/prisma");
const { env } = require("../config/env");
const { AppError } = require("../utils/app-error");

function signToken(user) {
  return jwt.sign({ email: user.email }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

class AuthService {
  async register(input) {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new AppError(
        409,
        "An account with this email already exists",
        "EMAIL_TAKEN",
      );
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
      },
    });

    return {
      token: signToken(user),
      user,
    };
  }

  async login(input) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new AppError(
        401,
        "Email or password is incorrect",
        "INVALID_CREDENTIALS",
      );
    }

    const passwordMatches = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new AppError(
        401,
        "Email or password is incorrect",
        "INVALID_CREDENTIALS",
      );
    }

    return {
      token: signToken(user),
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }
}

module.exports = new AuthService();
