function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} does not exist`
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;

  res.status(status).json({
    error: err.name || "Internal Server Error",
    message: err.message || "Something went wrong"
  });
}

module.exports = { notFoundHandler, errorHandler };