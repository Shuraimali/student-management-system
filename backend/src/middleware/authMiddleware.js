import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { verifyAuthToken } from "../utils/jwt.js";

/**
 * Protects private routes by validating the Bearer JWT in the Authorization header
 * and loading the corresponding user record onto req.user.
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
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            studentId: true,
            departmentId: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("User account no longer exists.", 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(new AppError("Session expired or invalid token. Please log in again.", 401));
    }
    return next(error);
  }
}

/**
 * Restricts route access to users whose role matches one of `allowedRoles`.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action.", 403)
      );
    }
    return next();
  };
}
