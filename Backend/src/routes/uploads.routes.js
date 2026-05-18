const { Router } = require("express");
const { requireAuth } = require("../middleware/auth");
const { asyncHandler } = require("../utils/async-handler");
const uploadsController = require("../controllers/uploads.controller");

const uploadsRouter = Router();

uploadsRouter.use(requireAuth);

uploadsRouter.post("/init", asyncHandler(uploadsController.initUpload));

uploadsRouter.post("/:id/complete", asyncHandler(uploadsController.completeUpload));

module.exports = { uploadsRouter };
