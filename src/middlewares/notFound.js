// src/middlewares/notFound.js

export default function notFound(req, res, next) {
  return res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}