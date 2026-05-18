const { z } = require("zod");
const folderService = require("../services/folder.service");

const createFolderSchema = z.object({
  name: z.string().trim().min(1).max(100),
  parentId: z.string().uuid().optional(),
});

const renameFolderSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

class FolderController {
  async createFolder(req, res) {
    const input = createFolderSchema.parse(req.body);
    const folder = await folderService.createFolder(
      req.user.id,
      input.name,
      input.parentId,
    );
    res.status(201).json(folder);
  }

  async getRootFolder(req, res) {
    const contents = await folderService.getFolderContents(req.user.id);
    res.json(contents);
  }

  async getFolderById(req, res) {
    const contents = await folderService.getFolderContents(
      req.user.id,
      req.params.id,
    );
    res.json(contents);
  }

  async renameFolder(req, res) {
    const input = renameFolderSchema.parse(req.body);
    const folder = await folderService.renameFolder(
      req.user.id,
      req.params.id,
      input.name,
    );
    res.json(folder);
  }

  async deleteFolder(req, res) {
    await folderService.softDeleteFolder(req.user.id, req.params.id);
    res.status(204).send();
  }
}

module.exports = new FolderController();
