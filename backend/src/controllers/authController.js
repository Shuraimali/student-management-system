import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { signAuthToken } from "../utils/jwt.js";

/**
 * POST /api/auth/login
 * Authenticates an admin using email + password and returns a signed JWT.
 */
export async function login(req, res, next) {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;

    if (!email || !password) {
      throw new AppError("Email and password are required.", 400);
    }

    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      throw new AppError("Invalid email or password.", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password.", 401);
    }

    const token = signAuthToken({
      adminId: admin.id,
      email: admin.email,
    });

    res.json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated admin's profile.
 */
export async function getMe(req, res) {
  res.json({
    success: true,
    data: {
      admin: req.admin,
    },
  });
}

/**
 * POST /api/auth/logout
 * Stateless JWT logout endpoint for consistent client session teardown.
 */
export async function logout(_req, res) {
  res.json({
    success: true,
    message: "Logged out successfully.",
  });
}
