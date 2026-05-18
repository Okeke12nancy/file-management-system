const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const { env } = require("./config/env");
const { authRouter } = require("./routes/auth.routes");
const { filesRouter } = require("./routes/files.routes");
const { foldersRouter } = require("./routes/folders.routes");
const { shareRouter } = require("./routes/share.routes");
const { uploadsRouter } = require("./routes/uploads.routes");
const { errorHandler, notFoundError } = require("./middleware/error-handler");

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/auth", authRouter);
app.use("/uploads", uploadsRouter);
app.use("/files", filesRouter);
app.use("/folders", foldersRouter);
app.use("/share", shareRouter);

app.use(notFoundError);
app.use(errorHandler);

module.exports = { app };
