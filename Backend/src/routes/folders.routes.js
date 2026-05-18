const { Router } = require("express");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/async-handler");
const folderController = require("../controllers/folder.controller");

const foldersRouter = Router();

foldersRouter.use(requireAuth);

foldersRouter.post("/", asyncHandler(folderController.createFolder));

foldersRouter.get("/", asyncHandler(folderController.getRootFolder));

foldersRouter.get("/:id", asyncHandler(folderController.getFolderById));

foldersRouter.patch("/:id", asyncHandler(folderController.renameFolder));

foldersRouter.delete("/:id", asyncHandler(folderController.deleteFolder));

module.exports = { foldersRouter };
