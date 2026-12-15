import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { verifyAuthToken } from "../utils/jwt.js";

/**
 * Protects private routes by validating the Bearer JWT in the Authorization header
 * and loading the corresponding admin record onto req.admin.
 */
export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication required. Please log in.", 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError("Authentication token is missing.", 401);
    }

    const decoded = verifyAuthToken(token);
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    if (!admin) {
      throw new AppError("Admin account no longer exists.", 401);
    }

    req.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new AppError("Session expired or invalid token. Please log in again.", 401));
    }
    return next(error);
  }
}
