import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import {
  normalizeStudentInput,
  normalizeStudentSelfUpdate,
  parsePositiveInt,
  validatePassword,
} from "../utils/validators.js";

const departmentSelect = {
  id: true,
  code: true,
  name: true,
  headOfDept: true,
};

const studentInclude = {
  department: { select: departmentSelect },
  user: { select: { id: true, email: true, role: true } },
};

/**
 * Ensures the target department exists before creating or updating a student.
 */
async function ensureDepartmentExists(departmentId) {
  const department = await prisma.department.findUnique({
    where: { id: departmentId },
    select: { id: true },
  });
  if (!department) {
    throw new AppError("Selected department does not exist.", 404);
  }
}

/**
 * GET /api/students/me
 * Returns the logged-in student's own academic profile and department details.
 */
export async function getMyProfile(req, res, next) {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
      include: studentInclude,
    });

    if (!student) {
      throw new AppError("No student profile is linked to this account.", 404);
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/students/me
 * Allows a logged-in student to update their own safe personal fields.
 */
export async function updateMyProfile(req, res, next) {
  try {
    const updates = normalizeStudentSelfUpdate(req.body);

    const existing = await prisma.student.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError("No student profile is linked to this account.", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: req.user.id },
        data: { name: `${updates.firstName} ${updates.lastName}` },
      });

      return tx.student.update({
        where: { id: existing.id },
        data: updates,
        include: studentInclude,
      });
    });

    res.json({
      success: true,
      message: "Your profile has been updated.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/students
 * Lists students with optional search (name, studentId, email), departmentId, and status filters.
 */
export async function getStudents(req, res, next) {
  try {
    const search = req.query.search?.trim();
    const rawDepartmentId = req.query.departmentId;
    const rawStatus = req.query.status?.trim().toUpperCase();

    const where = {};

    if (search) {
      where.OR = [
        { studentId: { contains: search, mode: "insensitive" } },
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    if (rawDepartmentId && rawDepartmentId !== "ALL") {
      where.departmentId = parsePositiveInt(rawDepartmentId, "departmentId");
    }

    if (rawStatus && rawStatus !== "ALL") {
      where.status = rawStatus;
    }

    const students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: studentInclude,
    });

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/students/:id
 * Fetches a single student record by numeric ID.
 */
export async function getStudentById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "student ID");

    const student = await prisma.student.findUnique({
      where: { id },
      include: studentInclude,
    });

    if (!student) {
      throw new AppError("Student not found.", 404);
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/students
 * Registers a new student and optionally creates a linked portal login if `password` is provided.
 */
export async function createStudent(req, res, next) {
  try {
    const data = normalizeStudentInput(req.body);
    const password = validatePassword(req.body?.password, false);
    await ensureDepartmentExists(data.departmentId);

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    const student = await prisma.$transaction(async (tx) => {
      let userId = null;

      if (passwordHash) {
        const user = await tx.user.create({
          data: {
            name: `${data.firstName} ${data.lastName}`,
            email: data.email,
            passwordHash,
            role: "STUDENT",
          },
        });
        userId = user.id;
      }

      return tx.student.create({
        data: { ...data, userId },
        include: studentInclude,
      });
    });

    res.status(201).json({
      success: true,
      message: passwordHash
        ? "Student and portal login created successfully."
        : "Student registered successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/students/:id
 * Updates a student's info, keeps any linked User account in sync,
 * and optionally creates or resets their portal password.
 */
export async function updateStudent(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "student ID");
    const data = normalizeStudentInput(req.body);
    const password = validatePassword(req.body?.password, false);
    await ensureDepartmentExists(data.departmentId);

    const existing = await prisma.student.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!existing) {
      throw new AppError("Student not found.", 404);
    }

    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    const student = await prisma.$transaction(async (tx) => {
      let nextUserId = existing.userId;
      const fullName = `${data.firstName} ${data.lastName}`;

      if (existing.userId) {
        const userUpdates = {
          name: fullName,
          email: data.email,
        };
        if (passwordHash) {
          userUpdates.passwordHash = passwordHash;
        }
        await tx.user.update({
          where: { id: existing.userId },
          data: userUpdates,
        });
      } else if (passwordHash) {
        const createdUser = await tx.user.create({
          data: {
            name: fullName,
            email: data.email,
            passwordHash,
            role: "STUDENT",
          },
        });
        nextUserId = createdUser.id;
      }

      return tx.student.update({
        where: { id },
        data: { ...data, userId: nextUserId },
        include: studentInclude,
      });
    });

    res.json({
      success: true,
      message: "Student updated successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/students/:id
 * Removes a student record (and any linked STUDENT login user) from the database.
 */
export async function deleteStudent(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "student ID");

    const existing = await prisma.student.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });

    if (!existing) {
      throw new AppError("Student not found.", 404);
    }

    await prisma.$transaction(async (tx) => {
      await tx.student.delete({ where: { id } });
      if (existing.userId) {
        await tx.user.delete({ where: { id: existing.userId } });
      }
    });

    res.json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
