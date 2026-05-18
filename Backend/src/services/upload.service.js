const { HeadObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const crypto = require("crypto");
const { prisma } = require("../config/prisma");
const { env } = require("../config/env");
const { s3Config } = require("../config/s3");
const { AppError } = require("../utils/app-error");
const { assertFolderBelongsToUser } = require("./folder.service");

class uploadService {
  async initUpload(userId, input) {
    if (input.fileSize > env.MAX_FILE_SIZE_BYTES) {
      throw new AppError(
        413,
        "Files cannot be larger than 10MB",
        "FILE_TOO_LARGE",
      );
    }

    if (input.folderId) {
      await assertFolderBelongsToUser(input.folderId, userId);
    }

    const safeFilename = input.filename.replace(/[^\w.\- ]+/g, "_");

    const file = await prisma.file.create({
      data: {
        name: input.filename,
        size: input.fileSize,
        mimeType: input.mimeType,
        userId,
        folderId: input.folderId || null,
        storageKey: `${userId}/${crypto.randomUUID()}-${safeFilename}`,
        status: "PENDING",
      },
    });

    const uploadUrl = await getSignedUrl(
      s3Config,
      new PutObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: file.storageKey,
        ContentType: input.mimeType,
      }),
      { expiresIn: env.UPLOAD_URL_EXPIRES_SECONDS },
    );

    return {
      uploadId: file.id,
      uploadUrl,
      method: "PUT",
      Headers: { "Content-Type": input.mimeType },
    };
  }

  async completeUpload(userId, uploadId) {
    const file = await prisma.file.findFirst({
      where: {
        id: uploadId,
        userId,
        deletedAt: null,
        status: "PENDING",
      },
    });

    if (!file) {
      throw new AppError(404, "Pending Upload not found", "UPLOAD_NOT_FOUND");
    }
    try {
      await s3Config.send(
        new HeadObjectCommand({
          Bucket: env.S3_BUCKET,
          Key: file.storageKey,
        }),
      );
    } catch {
      throw new AppError(
        400,
        "Uploaded File not found in storage. Please re-upload.",
        "UPLOAD_NOT_FOUND_IN_STORAGE",
      );
    }

    return prisma.file.update({
      where: { id: file.id },
      data: { status: "READY", completedAt: new Date() },
      select: {
        id: true,
        name: true,
        size: true,
        mimeType: true,
        folderId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}

module.exports = new uploadService();
