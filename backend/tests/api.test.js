import assert from "node:assert/strict";
import http from "node:http";
import { after, before, describe, it } from "node:test";
import bcrypt from "bcrypt";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

let server;
let baseUrl;
let adminHash;
let studentHash;
let adminToken;
let studentToken;

const originals = {
  userFindUnique: prisma.user.findUnique,
  userCreate: prisma.user.create,
  userUpdate: prisma.user.update,
  userDelete: prisma.user.delete,
  transaction: prisma.$transaction,
  deptFindMany: prisma.department.findMany,
  deptFindUnique: prisma.department.findUnique,
  deptCreate: prisma.department.create,
  deptUpdate: prisma.department.update,
  deptDelete: prisma.department.delete,
  deptCount: prisma.department.count,
  studentFindMany: prisma.student.findMany,
  studentFindUnique: prisma.student.findUnique,
  studentCreate: prisma.student.create,
  studentUpdate: prisma.student.update,
  studentDelete: prisma.student.delete,
  studentCount: prisma.student.count,
};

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

describe("Student Management System Multi-User API", () => {
  before(async () => {
    adminHash = await bcrypt.hash("Admin@123", 4);
    studentHash = await bcrypt.hash("Student@123", 4);

    prisma.user.findUnique = async ({ where }) => {
      if (where.email === "admin@sms.edu" || where.id === 1) {
        return {
          id: 1,
          name: "System Administrator",
          email: "admin@sms.edu",
          passwordHash: adminHash,
          role: "ADMIN",
          student: null,
          createdAt: new Date("2026-01-01T00:00:00Z"),
        };
      }
      if (where.email === "maya.patel@student.sms.edu" || where.id === 2) {
        return {
          id: 2,
          name: "Maya Patel",
          email: "maya.patel@student.sms.edu",
          passwordHash: studentHash,
          role: "STUDENT",
          student: { id: 1, studentId: "STU-2026-001", departmentId: 1 },
          createdAt: new Date("2026-01-02T00:00:00Z"),
        };
      }
      return null;
    };

    prisma.$transaction = async (callback) => callback(prisma);

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    prisma.user.findUnique = originals.userFindUnique;
    prisma.user.create = originals.userCreate;
    prisma.user.update = originals.userUpdate;
    prisma.user.delete = originals.userDelete;
    prisma.$transaction = originals.transaction;
    prisma.department.findMany = originals.deptFindMany;
    prisma.department.findUnique = originals.deptFindUnique;
    prisma.department.create = originals.deptCreate;
    prisma.department.update = originals.deptUpdate;
    prisma.department.delete = originals.deptDelete;
    prisma.department.count = originals.deptCount;
    prisma.student.findMany = originals.studentFindMany;
    prisma.student.findUnique = originals.studentFindUnique;
    prisma.student.create = originals.studentCreate;
    prisma.student.update = originals.studentUpdate;
    prisma.student.delete = originals.studentDelete;
    prisma.student.count = originals.studentCount;

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it("GET /api/health returns 200", async () => {
    const res = await request("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it("rejects unauthenticated and invalid JWT access with 401", async () => {
    const res1 = await request("/api/students");
    assert.equal(res1.status, 401);

    const res2 = await request("/api/auth/me", {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.equal(res2.status, 401);
  });

  it("authenticates ADMIN and STUDENT accounts with role metadata", async () => {
    const badRes = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@sms.edu", password: "wrong" }),
    });
    assert.equal(badRes.status, 401);

    const adminRes = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: "admin@sms.edu", password: "Admin@123" }),
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.data.user.role, "ADMIN");
    adminToken = adminRes.body.data.token;

    const studentRes = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: "maya.patel@student.sms.edu",
        password: "Student@123",
      }),
    });
    assert.equal(studentRes.status, 200);
    assert.equal(studentRes.body.data.user.role, "STUDENT");
    studentToken = studentRes.body.data.token;
  });

  it("supports public department listing and student self-registration", async () => {
    prisma.department.findMany = async () => [
      { id: 1, code: "CS", name: "Computer Science" },
    ];
    prisma.department.findUnique = async ({ where }) =>
      where.id === 1 ? { id: 1 } : null;
    prisma.user.create = async ({ data }) => ({
      id: 99,
      name: data.name,
      email: data.email,
      role: data.role,
    });
    prisma.student.create = async ({ data }) => ({
      id: 50,
      studentId: data.studentId,
      departmentId: data.departmentId,
    });

    const deptRes = await request("/api/auth/departments");
    assert.equal(deptRes.status, 200);
    assert.equal(deptRes.body.data[0].code, "CS");

    const regRes = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        studentId: "stu-2026-099",
        firstName: "Amina",
        lastName: "Yusuf",
        email: "amina.yusuf@student.sms.edu",
        password: "Password123",
        departmentId: 1,
      }),
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.data.user.role, "STUDENT");
    assert.ok(regRes.body.data.token);
  });

  it("enforces RBAC: blocks STUDENT from Admin endpoints and allows /api/students/me", async () => {
    const blockedDash = await request("/api/dashboard/stats", {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(blockedDash.status, 403);

    const blockedList = await request("/api/students", {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(blockedList.status, 403);

    const blockedDeptCreate = await request("/api/departments", {
      method: "POST",
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({ code: "BIO", name: "Biology" }),
    });
    assert.equal(blockedDeptCreate.status, 403);

    prisma.student.findUnique = async ({ where }) => {
      if (where.userId === 2) {
        return {
          id: 1,
          studentId: "STU-2026-001",
          firstName: "Maya",
          lastName: "Patel",
          email: "maya.patel@student.sms.edu",
          phone: "+1-555-0101",
          gender: "FEMALE",
          status: "ACTIVE",
          departmentId: 1,
          department: { id: 1, code: "CS", name: "Computer Science", headOfDept: "Dr. Ada Lovelace" },
        };
      }
      return null;
    };
    prisma.user.update = async ({ data }) => ({ id: 2, name: data.name });
    prisma.student.update = async ({ data }) => ({
      id: 1,
      studentId: "STU-2026-001",
      ...data,
      department: { id: 1, code: "CS", name: "Computer Science", headOfDept: "Dr. Ada Lovelace" },
    });

    const myProfile = await request("/api/students/me", {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(myProfile.status, 200);
    assert.equal(myProfile.body.data.studentId, "STU-2026-001");

    const updatedSelf = await request("/api/students/me", {
      method: "PUT",
      headers: { Authorization: `Bearer ${studentToken}` },
      body: JSON.stringify({
        firstName: "Maya",
        lastName: "Patel-Updated",
        phone: "+1-555-9999",
        gender: "FEMALE",
      }),
    });
    assert.equal(updatedSelf.status, 200);
    assert.equal(updatedSelf.body.data.lastName, "Patel-Updated");
  });

  it("handles Admin department CRUD and blocks deleting departments with enrolled students", async () => {
    prisma.department.findMany = async () => [
      { id: 1, code: "CS", name: "Computer Science", _count: { students: 3 } },
      { id: 2, code: "ART", name: "Fine Arts", _count: { students: 0 } },
    ];
    prisma.department.create = async ({ data }) => ({ id: 3, ...data });
    prisma.department.findUnique = async ({ where }) => {
      if (where.id === 1) return { id: 1, name: "Computer Science", _count: { students: 3 } };
      if (where.id === 2) return { id: 2, name: "Fine Arts", _count: { students: 0 } };
      return null;
    };
    prisma.department.delete = async ({ where }) => ({ id: where.id });

    const listRes = await request("/api/departments", {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert.equal(listRes.status, 200);

    const createRes = await request("/api/departments", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ code: "math", name: "Mathematics" }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.code, "MATH");

    const blockedDelete = await request("/api/departments/1", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(blockedDelete.status, 409);

    const okDelete = await request("/api/departments/2", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(okDelete.status, 200);
  });

  it("handles Admin student CRUD, optional portal login creation, search, and filter", async () => {
    let capturedWhere = null;
    prisma.student.findMany = async ({ where }) => {
      capturedWhere = where;
      return [
        {
          id: 1,
          studentId: "STU-2026-001",
          firstName: "Maya",
          lastName: "Patel",
          email: "maya.patel@student.sms.edu",
          status: "ACTIVE",
          departmentId: 1,
          department: { id: 1, code: "CS", name: "Computer Science" },
          user: { id: 2, email: "maya.patel@student.sms.edu", role: "STUDENT" },
        },
      ];
    };
    prisma.department.findUnique = async ({ where }) =>
      where.id === 1 ? { id: 1 } : null;
    prisma.user.create = async ({ data }) => ({ id: 20, ...data });
    prisma.student.create = async ({ data }) => ({
      id: 10,
      ...data,
      department: { id: 1, code: "CS", name: "Computer Science" },
      user: data.userId ? { id: data.userId, email: data.email, role: "STUDENT" } : null,
    });
    let syncedUserUpdate = null;
    prisma.user.update = async ({ data }) => {
      syncedUserUpdate = data;
      return { id: 20, ...data };
    };
    prisma.student.update = async ({ where, data }) => ({
      id: where.id,
      ...data,
      department: { id: 1, code: "CS", name: "Computer Science" },
      user: { id: 20, email: data.email, role: "STUDENT" },
    });
    prisma.student.findUnique = async ({ where }) =>
      where.id === 10 ? { id: 10, userId: 20 } : null;
    prisma.student.delete = async ({ where }) => ({ id: where.id });
    prisma.user.delete = async ({ where }) => ({ id: where.id });

    const searchRes = await request("/api/students?search=Maya&departmentId=1", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(searchRes.status, 200);
    assert.equal(capturedWhere.departmentId, 1);

    const createRes = await request("/api/students", {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        studentId: "stu-2026-010",
        firstName: "Jordan",
        lastName: "Lee",
        email: "Jordan.Lee@student.sms.edu",
        departmentId: 1,
        password: "TempPassword1",
      }),
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.user.role, "STUDENT");

    const updateRes = await request("/api/students/10", {
      method: "PUT",
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        studentId: "STU-2026-010",
        firstName: "Jordan",
        lastName: "Lee",
        email: "jordan.new@student.sms.edu",
        status: "GRADUATED",
        departmentId: 1,
      }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, "GRADUATED");
    assert.equal(syncedUserUpdate.email, "jordan.new@student.sms.edu");

    const deleteRes = await request("/api/students/10", {
      method: "DELETE",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleteRes.status, 200);
  });

  it("returns dashboard statistics for ADMIN", async () => {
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
    ];
    prisma.student.findMany = async () => [];

    const res = await request("/api/dashboard/stats", {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.summary.totalStudents, 8);
  });
});
