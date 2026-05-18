const { prisma } = require("../config/prisma");
const { AppError } = require("../utils/app-error");

async function assertFolderBelongsToUser(folderId, userId) {
  const folder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId,
      deletedAt: null,
    },
  });

  if (!folder) {
    throw new AppError(404, "Folder not found", "FOLDER_NOT_FOUND");
  }

  return folder;
}

async function createFolder(userId, name, parentId) {
  if (parentId) {
    await assertFolderBelongsToUser(parentId, userId);
  }

  return prisma.folder.create({
    data: {
      name,
      userId,
      parentId: parentId || null,
    },
  });
}

async function getFolderContents(userId, folderId) {
  if (folderId) {
    await assertFolderBelongsToUser(folderId, userId);
  }

  const [folder, folders, files] = await Promise.all([
    folderId
      ? prisma.folder.findFirst({
          where: { id: folderId, userId, deletedAt: null },
          select: {
            id: true,
            name: true,
            parentId: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve(null),
    prisma.folder.findMany({
      where: {
        userId,
        parentId: folderId || null,
        deletedAt: null,
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        parentId: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.file.findMany({
      where: {
        userId,
        folderId: folderId || null,
        deletedAt: null,
        status: "READY",
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        size: true,
        mimeType: true,
        folderId: true,
        updatedAt: true,
        createdAt: true,
        shareTokens: {
          where: {
            expiresAt: {
              gt: new Date(),
            },
          },
          select: { id: true },
          take: 1,
        },
      },
    }),
  ]);

  const visibleFiles = files.map((file) => ({
    id: file.id,
    name: file.name,
    size: file.size,
    mimeType: file.mimeType,
    folderId: file.folderId,
    updatedAt: file.updatedAt,
    createdAt: file.createdAt,
    hasActiveShare: file.shareTokens.length > 0,
  }));

  return {
    folder,
    folders,
    files: visibleFiles,
  };
}

async function renameFolder(userId, folderId, name) {
  await assertFolderBelongsToUser(folderId, userId);

  return prisma.folder.update({
    where: { id: folderId },
    data: { name },
  });
}

async function softDeleteFolder(userId, folderId) {
  await assertFolderBelongsToUser(folderId, userId);
  const deletedAt = new Date();
  const foldersToDelete = await collectFolderIds(userId, folderId);

  await prisma.$transaction([
    prisma.folder.updateMany({
      where: {
        userId,
        id: { in: foldersToDelete },
      },
      data: { deletedAt },
    }),
    prisma.file.updateMany({
      where: {
        userId,
        folderId: { in: foldersToDelete },
      },
      data: { deletedAt },
    }),
  ]);
}

async function collectFolderIds(userId, rootFolderId) {
  const folderIds = [rootFolderId];
  const queue = [rootFolderId];

  while (queue.length > 0) {
    const parentId = queue.shift();

    const children = await prisma.folder.findMany({
      where: {
        userId,
        parentId,
        deletedAt: null,
      },
      select: { id: true },
    });

    for (const child of children) {
      folderIds.push(child.id);
      queue.push(child.id);
    }
  }

  return folderIds;
}

module.exports = {
  assertFolderBelongsToUser,
  createFolder,
  getFolderContents,
  renameFolder,
  softDeleteFolder,
};
