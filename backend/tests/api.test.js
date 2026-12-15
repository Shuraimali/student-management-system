import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcrypt";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

let server;
let baseUrl;
let adminHash;
let authToken;

const originalAdminFindUnique = prisma.admin.findUnique;
const originalDeptFindMany = prisma.department.findMany;
const originalDeptFindUnique = prisma.department.findUnique;
const originalDeptCreate = prisma.department.create;
const originalDeptUpdate = prisma.department.update;
const originalDeptDelete = prisma.department.delete;
const originalDeptCount = prisma.department.count;
const originalStudentFindMany = prisma.student.findMany;
const originalStudentFindUnique = prisma.student.findUnique;
const originalStudentCreate = prisma.student.create;
const originalStudentUpdate = prisma.student.update;
const originalStudentDelete = prisma.student.delete;
const originalStudentCount = prisma.student.count;

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  const body = await response.json();
  return { status: response.status, body };
}

describe("Student Management System API", () => {
  before(async () => {
    adminHash = await bcrypt.hash("Admin@123", 4);

    // Stub Prisma client methods while keeping Express routing, JWT, bcrypt, and validators real
    prisma.admin.findUnique = async ({ where }) => {
      if (where.email === "admin@sms.edu" || where.id === 1) {
        return {
          id: 1,
          name: "System Administrator",
          email: "admin@sms.edu",
          passwordHash: adminHash,
          createdAt: new Date("2026-01-01T00:00:00Z"),
        };
      }
      return null;
    };

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    prisma.admin.findUnique = originalAdminFindUnique;
    prisma.department.findMany = originalDeptFindMany;
    prisma.department.findUnique = originalDeptFindUnique;
    prisma.department.create = originalDeptCreate;
    prisma.department.update = originalDeptUpdate;
    prisma.department.delete = originalDeptDelete;
    prisma.department.count = originalDeptCount;
    prisma.student.findMany = originalStudentFindMany;
    prisma.student.findUnique = originalStudentFindUnique;
    prisma.student.create = originalStudentCreate;
    prisma.student.update = originalStudentUpdate;
    prisma.student.delete = originalStudentDelete;
    prisma.student.count = originalStudentCount;

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("GET /api/health returns 200", async () => {
    const res = await request("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it("rejects unauthenticated access to protected routes with 401", async () => {
    const res = await request("/api/students");
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it("rejects invalid JWT tokens with 401", async () => {
    const res = await request("/api/auth/me", {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.equal(res.status, 401);
  });

  it("authenticates admin with valid credentials and returns JWT", async () => {
    const badRes = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@sms.edu", password: "wrong" }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@sms.edu", password: "Admin@123" }),
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.success, true);
    assert.ok(okRes.body.data.token);
    assert.equal(okRes.body.data.admin.email, "admin@sms.edu");

    authToken = okRes.body.data.token;
  });

  it("returns current admin profile on GET /api/auth/me", async () => {
    const res = await request("/api/auth/me", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.admin.email, "admin@sms.edu");
  });

  it("handles department CRUD and blocks deleting departments with enrolled students", async () => {
    prisma.department.findMany = async () => [
      { id: 1, code: "CS", name: "Computer Science", _count: { students: 3 } },
      { id: 2, code: "ART", name: "Fine Arts", _count: { students: 0 } },
    ];
    prisma.department.create = async ({ data }) => ({ id: 3, ...data });
    prisma.department.findUnique = async ({ where }) => {
      if (where.id === 1) {
        return { id: 1, name: "Computer Science", _count: { students: 3 } };
      }
      if (where.id === 2) {
        return { id: 2, name: "Fine Arts", _count: { students: 0 } };
      }
      return null;
    };
    prisma.department.delete = async ({ where }) => ({ id: where.id });

    const listRes = await request("/api/departments", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data[0].studentCount, 3);

    const createRes = await request("/api/departments", {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({ code: "math", name: "Mathematics" }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.code, "MATH");

    const blockedDelete = await request("/api/departments/1", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(blockedDelete.status, 409);

    const okDelete = await request("/api/departments/2", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(okDelete.status, 200);
  });

  it("handles student CRUD, search, and department filter", async () => {
    let capturedWhere = null;
    prisma.student.findMany = async ({ where }) => {
      capturedWhere = where;
      return [
        {
          id: 1,
          studentId: "STU-2026-001",
          firstName: "Maya",
          lastName: "Patel",
          email: "maya@student.sms.edu",
          status: "ACTIVE",
          departmentId: 1,
          department: { id: 1, code: "CS", name: "Computer Science" },
        },
      ];
    };
    prisma.department.findUnique = async ({ where }) =>
      where.id === 1 ? { id: 1 } : null;
    prisma.student.create = async ({ data }) => ({
      id: 10,
      ...data,
      department: { id: 1, code: "CS", name: "Computer Science" },
    });
    prisma.student.update = async ({ where, data }) => ({
      id: where.id,
      ...data,
      department: { id: 1, code: "CS", name: "Computer Science" },
    });
    prisma.student.delete = async ({ where }) => ({ id: where.id });

    const searchRes = await request("/api/students?search=Maya&departmentId=1", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(searchRes.status, 200);
    assert.equal(capturedWhere.departmentId, 1);
    assert.ok(Array.isArray(capturedWhere.OR));

    const createRes = await request("/api/students", {
      method: "POST",
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        studentId: "stu-2026-010",
        firstName: "Jordan",
        lastName: "Lee",
        email: "Jordan.Lee@student.sms.edu",
        departmentId: 1,
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.studentId, "STU-2026-010");
    assert.equal(createRes.body.data.email, "jordan.lee@student.sms.edu");

    const updateRes = await request("/api/students/10", {
      method: "PUT",
      headers: { Authorization: `Bearer ${authToken}` },
      body: JSON.stringify({
        studentId: "STU-2026-010",
        firstName: "Jordan",
        lastName: "Lee",
        email: "jordan.lee@student.sms.edu",
        status: "GRADUATED",
        departmentId: 1,
      }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, "GRADUATED");

    const deleteRes = await request("/api/students/10", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(deleteRes.status, 200);
  });

  it("returns dashboard statistics on GET /api/dashboard/stats", async () => {
    prisma.student.count = async (arg) => {
      if (!arg) return 8;
      if (arg.where?.status === "ACTIVE") return 6;
      if (arg.where?.status === "GRADUATED") return 1;
      if (arg.where?.status === "INACTIVE") return 1;
      return 0;
    };
    prisma.department.count = async () => 4;
    prisma.department.findMany = async () => [
      { id: 1, code: "CS", name: "Computer Science", _count: { students: 3 } },
      { id: 2, code: "EE", name: "Electrical Engineering", _count: { students: 2 } },
    ];
    prisma.student.findMany = async () => [
      {
        id: 1,
        studentId: "STU-2026-001",
        firstName: "Maya",
        lastName: "Patel",
        email: "maya@student.sms.edu",
        status: "ACTIVE",
        enrollmentDate: new Date("2026-09-01"),
        department: { id: 1, code: "CS", name: "Computer Science" },
      },
    ];

    const res = await request("/api/dashboard/stats", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.summary.totalStudents, 8);
    assert.equal(res.body.data.summary.totalDepartments, 4);
    assert.equal(res.body.data.departmentBreakdown[0].code, "CS");
    assert.equal(res.body.data.recentStudents.length, 1);
  });
});
