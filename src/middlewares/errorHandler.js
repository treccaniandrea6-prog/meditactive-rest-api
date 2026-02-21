// src/middlewares/errorHandler.js

export default function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error("❌ Error:", err);

  // If headers already sent, delegate to default Express handler
  if (res.headersSent) return next(err);

  const status = err.statusCode || err.status || 500;

  // If it's a known "safe" error, use its message; otherwise generic
  const message =
    status >= 500
      ? "Something went wrong"
      : err.message || "Request failed";

  return res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Error",
    message,
  });
}