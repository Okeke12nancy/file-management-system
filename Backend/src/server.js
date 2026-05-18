const { app } = require("./app");
const { env } = require("./config/env");
const { prisma } = require("./config/prisma");
const { ensureBucketExists } = require("./config/s3");

async function startServer() {
  await prisma.$connect();
  await ensureBucketExists();

  app.listen(env.PORT, () => {
    console.log(`Backend API running on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
