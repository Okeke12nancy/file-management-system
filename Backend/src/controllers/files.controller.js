const { z } = require("zod");
const fileService = require("../services/file.service");
const shareService = require("../services/share.service");

const renameFileSchema = z.object({
   name: z.string().min(1, "New name cannot be empty"),
  // newName: z.string().min(1, "New name cannot be empty"),
});
class FilesController {
  async renameFile(req, res) {
    const input = renameFileSchema.parse(req.body);
    const file = await fileService.renameFile(
      req.params.id,
      req.user.id,
      input.name,
    );
  }

  async deleteFile(req, res) {
    await fileService.softDeleteFile(req.params.id, req.user.id);
    res.status(204).send();
  }

  async getDownloadUrl(req, res) {
    const result = await fileService.generatePresignedUrl(
      req.user.id,
      req.params.id,
    );
    res.json(result);
  }

  async shareFile(req, res) {
    const result = await shareService.createShareLink(
      req.user.id,
      req.params.id,
    );
    res.status(201).json(result);
  }
}

module.exports = new FilesController();
