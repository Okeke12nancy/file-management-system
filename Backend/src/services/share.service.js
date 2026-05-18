const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { prisma } = require("../config/prisma");
const { env } = require("../config/env");
const { s3Config } = require("../config/s3");
const { AppError } = require("../utils/app-error");
const { generateToken, sha256Hash } = require("../utils/token");
const { assertFileBelongsToUser } = require("./file.service");

class ShareService {
  async createShareLink(userId, fileId) {
    await assertFileBelongsToUser(fileId, userId);

    const token = generateToken();
    const expiresAt = new Date(
      Date.now() + env.SHARE_TOKEN_EXPIRES_MINUTES * 60 * 1000,
    );

    await prisma.shareToken.create({
      data: {
        tokenHash: sha256Hash(token),
        fileId,
        expiresAt,
      },
    });

    return {
      token,
      shareUrl: `${env.FRONTEND_URL}/share/${token}`,
      expiresAt,
    };
  }

  async getSharedDownloadUrl(token) {
    const shareToken = await prisma.shareToken.findFirst({
      where: {
        tokenHash: sha256Hash(token),
        expiresAt: {
          gt: new Date(),
        },
        file: {
          deletedAt: null,
          status: "READY",
        },
      },
      include: {
        file: true,
      },
    });

    if (!shareToken) {
      throw new AppError(
        404,
        "Share link is invalid or expired",
        "SHARE_LINK_INVALID",
      );
    }

    const downloadUrl = await getSignedUrl(
      s3Config,
      new GetObjectCommand({
        Bucket: env.S3_BUCKET,
        Key: shareToken.file.storageKey,
      }),
      { expiresIn: env.DOWNLOAD_URL_EXPIRES_SECONDS },
    );

    return {
      file: {
        id: shareToken.file.id,
        name: shareToken.file.name,
        size: shareToken.file.size,
        mimeType: shareToken.file.mimeType,
      },
      downloadUrl,
    };
  }
}

module.exports = new ShareService();
