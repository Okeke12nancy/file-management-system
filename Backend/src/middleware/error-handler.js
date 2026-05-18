const {
  PrismaClientKnownRequestError,
} = require("@prisma/client/runtime/library");
const { AppError } = require("../utils/app-error");
const { ZodError } = require("zod");

function notFoundError(req, _res, next) {
  next(
    new AppError(
      404,
      `Route Not Found: ${req.method} ${req.path}`,
      "ROUTE_NOT_FOUND",
    ),
  );
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Some fields are invalid",
        details: error.flatten().fieldErrors,
      },
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
  }

  if (
    error instanceof PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    return res.status(409).json({
      error: {
        code: "CONFLICT",
        message: "A record with this value already exists",
      },
    });
  }

  console.error(error);

  return res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
  });
}

module.exports = { notFoundError, errorHandler };
