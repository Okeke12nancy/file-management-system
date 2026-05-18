function asyncHandler(route) {
  return (req, res, next) => {
    route(req, res, next).catch(next);
  };
}

module.exports = { asyncHandler };
