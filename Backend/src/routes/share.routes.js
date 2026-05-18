const { Router } = require("express");
const { asyncHandler } = require("../utils/async-handler");
const shareController = require("../controllers/share.controller");

const shareRouter = Router();

shareRouter.get("/:token", asyncHandler(shareController.getSharedDownloadUrl));

module.exports = { shareRouter };
