import { env } from "../config/env.js";

/**
 * Fallback middleware for unmatched API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler that maps known Prisma and application errors
 * into clean, consistent JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // Prisma unique constraint violation (e.g., duplicate email, studentId, or department code)
  if (err.code === "P2002") {
    statusCode = 409;
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : "field";
    message = `A record with this ${fields} already exists.`;
  }

  // Prisma record not found during update/delete
  if (err.code === "P2025") {
    statusCode = 404;
    message = "The requested record could not be found.";
  }

  // Prisma foreign key constraint failure
  if (err.code === "P2003") {
    statusCode = 409;
    message = "Operation blocked because related records depend on this item.";
  }

  if (statusCode >= 500 && env.nodeEnv === "development") {
    console.error("[Server Error]", err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
