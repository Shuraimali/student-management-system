import { prisma } from "../config/prisma.js";

/**
 * GET /api/dashboard/stats
 * Aggregates student/department counts, status statistics, and recent enrollments.
 */
export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalStudents,
      totalDepartments,
      activeStudents,
      graduatedStudents,
      inactiveStudents,
      departments,
      recentStudents,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.department.count(),
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.student.count({ where: { status: "GRADUATED" } }),
      prisma.student.count({ where: { status: "INACTIVE" } }),
      prisma.department.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: { select: { students: true } },
        },
      }),
      prisma.student.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          department: {
            select: { id: true, code: true, name: true },
          },
        },
      }),
    ]);

    const departmentBreakdown = departments
      .map((dept) => ({
        id: dept.id,
        code: dept.code,
        name: dept.name,
        studentCount: dept._count.students,
      }))
      .sort((a, b) => b.studentCount - a.studentCount);

    res.json({
      success: true,
      data: {
        summary: {
          totalStudents,
          totalDepartments,
          activeStudents,
          graduatedStudents,
          inactiveStudents,
        },
        departmentBreakdown,
        recentStudents,
      },
    });
  } catch (error) {
    next(error);
  }
}
