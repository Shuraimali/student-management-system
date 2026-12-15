import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { normalizeStudentInput, parsePositiveInt } from "../utils/validators.js";

const departmentSelect = {
  id: true,
  code: true,
  name: true,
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
      include: {
        department: { select: departmentSelect },
      },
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
      include: {
        department: { select: departmentSelect },
      },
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
 * Registers a new student and links them to a department.
 */
export async function createStudent(req, res, next) {
  try {
    const data = normalizeStudentInput(req.body);
    await ensureDepartmentExists(data.departmentId);

    const student = await prisma.student.create({
      data,
      include: {
        department: { select: departmentSelect },
      },
    });

    res.status(201).json({
      success: true,
      message: "Student registered successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/students/:id
 * Updates an existing student's information or department assignment.
 */
export async function updateStudent(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "student ID");
    const data = normalizeStudentInput(req.body);
    await ensureDepartmentExists(data.departmentId);

    const student = await prisma.student.update({
      where: { id },
      data,
      include: {
        department: { select: departmentSelect },
      },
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
 * Removes a student record from the database.
 */
export async function deleteStudent(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "student ID");

    await prisma.student.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
