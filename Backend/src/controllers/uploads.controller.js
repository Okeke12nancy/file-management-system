const { z } = require("zod");
const uploadService = require("../services/upload.service");

const initUploadSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  fileSize: z.number().int().positive(),
  mimeType: z.string().trim().min(1).max(150),
  folderId: z.string().uuid().optional(),
});

class UploadsController {
  async initUpload(req, res) {
    const input = initUploadSchema.parse(req.body);
    const result = await uploadService.initUpload(req.user.id, input);
    res.status(201).json(result);
  }

  async completeUpload(req, res) {
    const result = await uploadService.completeUpload(
      req.user.id,
      req.params.id,
    );
    res.json(result);
  }
}

module.exports = new UploadsController();
