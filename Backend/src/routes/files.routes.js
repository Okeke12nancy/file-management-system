const { Router } = require("express");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/async-handler");
const filesController = require("../controllers/files.controller");

const filesRouter = Router();

filesRouter.use(requireAuth);

filesRouter.patch("/:id", asyncHandler(filesController.renameFile));

filesRouter.delete("/:id", asyncHandler(filesController.deleteFile));

filesRouter.get("/:id/download", asyncHandler(filesController.getDownloadUrl));

filesRouter.post("/:id/share", asyncHandler(filesController.shareFile));

module.exports = { filesRouter };
