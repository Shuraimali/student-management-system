import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { signAuthToken } from "../utils/jwt.js";
import { normalizeStudentInput, validatePassword } from "../utils/validators.js";

function formatAuthUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    student: user.student || null,
  };
}

/**
 * POST /api/auth/login
 * Authenticates any user (ADMIN or STUDENT) using email + password and returns a signed JWT.
 */
export async function login(req, res, next) {
  try {
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;

    if (!email || !password) {
      throw new AppError("Email and password are required.", 400);
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        student: {
          select: { id: true, studentId: true, departmentId: true },
        },
      },
    });

    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password.", 401);
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        user: formatAuthUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/register
 * Allows a new student to self-register a portal account linked to a Student profile.
 */
export async function register(req, res, next) {
  try {
    const password = validatePassword(req.body?.password, true);
    const studentData = normalizeStudentInput({
      ...req.body,
      status: "ACTIVE",
    });

    const department = await prisma.department.findUnique({
      where: { id: studentData.departmentId },
      select: { id: true },
    });
    if (!department) {
      throw new AppError("Selected department does not exist.", 404);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: `${studentData.firstName} ${studentData.lastName}`,
          email: studentData.email,
          passwordHash,
          role: "STUDENT",
        },
      });

      const student = await tx.student.create({
        data: {
          ...studentData,
          userId: user.id,
        },
        select: { id: true, studentId: true, departmentId: true },
      });

      return { ...user, student };
    });

    const token = signAuthToken({
      userId: createdUser.id,
      email: createdUser.email,
      role: createdUser.role,
    });

    res.status(201).json({
      success: true,
      message: "Student account created successfully.",
      data: {
        token,
        user: formatAuthUser(createdUser),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/departments
 * Public endpoint providing department IDs and names for the student sign-up form.
 */
export async function getPublicDepartments(_req, res, next) {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true },
    });

    res.json({
      success: true,
      data: departments,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile and role.
 */
export async function getMe(req, res) {
  res.json({
    success: true,
    data: {
      user: req.user,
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
