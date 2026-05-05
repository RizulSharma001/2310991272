/**
 * Error Handler Middleware
 * Catches any unhandled errors thrown in route handlers and
 * returns a consistent JSON error response.
 */

const { error, warn } = require("../utils/logger");

/**
 * Express error-handling middleware (4 params required by Express convention).
 */
async function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || 500;
  const level = statusCode >= 500 ? "error" : "warn";

  if (level === "error") {
    await error(
      "middleware",
      `Unhandled error on ${req.method} ${req.originalUrl}: [${statusCode}] ${err.message}`
    );
  } else {
    await warn(
      "middleware",
      `Client error on ${req.method} ${req.originalUrl}: [${statusCode}] ${err.message}`
    );
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack })
  });
}

/**
 * 404 handler for unmatched routes.
 */
async function notFoundHandler(req, res) {
  await warn("middleware", `Route not found: ${req.method} ${req.originalUrl}`);
  return res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
}

module.exports = { errorHandler, notFoundHandler };
