const shareService = require("../services/share.service");

async function getSharedDownloadUrl(req, res) {
  const result = await shareService.getSharedDownloadUrl(req.params.token);
  res.json(result);
}

module.exports = { getSharedDownloadUrl };
