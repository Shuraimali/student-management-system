import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";
import { normalizeDepartmentInput, parsePositiveInt } from "../utils/validators.js";

/**
 * GET /api/departments
 * Lists all departments along with their enrolled student counts.
 */
export async function getDepartments(_req, res, next) {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { students: true },
        },
      },
    });

    const formatted = departments.map(({ _count, ...dept }) => ({
      ...dept,
      studentCount: _count.students,
    }));

    res.json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/departments
 * Creates a new academic department.
 */
export async function createDepartment(req, res, next) {
  try {
    const data = normalizeDepartmentInput(req.body);
    const department = await prisma.department.create({
      data,
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully.",
      data: { ...department, studentCount: 0 },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/departments/:id
 * Updates an existing department's details.
 */
export async function updateDepartment(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "department ID");
    const data = normalizeDepartmentInput(req.body);

    const updated = await prisma.department.update({
      where: { id },
      data,
      include: {
        _count: { select: { students: true } },
      },
    });

    const { _count, ...dept } = updated;
    res.json({
      success: true,
      message: "Department updated successfully.",
      data: { ...dept, studentCount: _count.students },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/departments/:id
 * Deletes a department only when no students are assigned to it.
 */
export async function deleteDepartment(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id, "department ID");

    const department = await prisma.department.findUnique({
      where: { id },
      include: {
        _count: { select: { students: true } },
      },
    });

    if (!department) {
      throw new AppError("Department not found.", 404);
    }

    if (department._count.students > 0) {
      throw new AppError(
        `Cannot delete "${department.name}" because ${department._count.students} student(s) are currently enrolled. Reassign or delete those students first.`,
        409
      );
    }

    await prisma.department.delete({ where: { id } });

    res.json({
      success: true,
      message: "Department deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
