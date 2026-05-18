const dotenv = require("dotenv");
const { z } = require("zod");

dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(20, "JWT_SECRET should be at least 20 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().default(4000),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),

  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default("us-east-1"),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_FORCE_PATH_STYLE: z.coerce.boolean().default(true),

  MAX_FILE_SIZE_BYTES: z.coerce
    .number()
    .positive()
    .default(10 * 1024 * 1024),
  UPLOAD_URL_EXPIRES_SECONDS: z.coerce.number().positive().default(900),
  DOWNLOAD_URL_EXPIRES_SECONDS: z.coerce.number().positive().default(300),
  SHARE_TOKEN_EXPIRES_MINUTES: z.coerce.number().positive().default(60),
});

const env = envSchema.parse(process.env);

module.exports = { env };
