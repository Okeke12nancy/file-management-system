const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { prisma } = require("../config/prisma");
const { env } = require("../config/env");
const { s3Config } = require("../config/s3");
const { AppError } = require("../utils/app-error");

class FileService {
  async assertFileBelongsToUser(fileId, userId) {
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        userId: userId,
        deletedAt: null,
        status: "READY",
      },
    });

    if (!file) {
      throw new AppError(404, "File not found", "FILE_NOT_FOUND");
    }

    return file;
  }

  async renameFile(fileId, userId, name) {
    const file = await this.assertFileBelongsToUser(fileId, userId);

    return prisma.file.update({
      where: { id: fileId },
      data: { name },
    });
  }

  async softDeleteFile(fileId, userId) {
    await this.assertFileBelongsToUser(fileId, userId);

    return prisma.file.update({
      where: { id: fileId },
      data: { deletedAt: new Date() },
    });
  }

  async generatePresignedUrl(userId, fileId) {
    const file = await this.assertFileBelongsToUser(fileId, userId);

    const url = await getSignedUrl(
      s3Config,
      new GetObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: file.storageKey,
      }),
      { expiresIn: env.DOWNLOAD_URL_EXPIRES_SECONDS },
    );
    return { url };
  }
}

module.exports = new FileService();
