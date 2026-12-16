import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const onlyIfEmpty = process.argv.includes("--if-empty");
  if (onlyIfEmpty) {
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      console.log("Database already initialized; skipping seed.");
      return;
    }
  }

  console.log("Seeding database...");

  // 1. Seed initial Admin user
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@sms.edu" },
    update: { role: "ADMIN" },
    create: {
      name: "System Administrator",
      email: "admin@sms.edu",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });
  console.log(`Admin ready: ${admin.email}`);

  // 2. Seed initial Departments
  const departmentData = [
    {
      code: "CS",
      name: "Computer Science",
      description: "Software engineering, algorithms, AI, and distributed systems.",
      headOfDept: "Dr. Ada Lovelace",
    },
    {
      code: "EE",
      name: "Electrical Engineering",
      description: "Circuits, embedded systems, signal processing, and power.",
      headOfDept: "Dr. Nikola Tesla",
    },
    {
      code: "BA",
      name: "Business Administration",
      description: "Management, finance, marketing, and organizational strategy.",
      headOfDept: "Prof. Peter Drucker",
    },
    {
      code: "MATH",
      name: "Mathematics",
      description: "Pure and applied mathematics, statistics, and modeling.",
      headOfDept: "Dr. Katherine Johnson",
    },
  ];

  const departments = {};
  for (const dept of departmentData) {
    const record = await prisma.department.upsert({
      where: { code: dept.code },
      update: {
        name: dept.name,
        description: dept.description,
        headOfDept: dept.headOfDept,
      },
      create: dept,
    });
    departments[dept.code] = record;
  }
  console.log(`Seeded ${Object.keys(departments).length} departments.`);

  // 3. Seed a demo Student login account linked to STU-2026-001
  const studentPasswordHash = await bcrypt.hash("Student@123", 10);
  const demoStudentUser = await prisma.user.upsert({
    where: { email: "maya.patel@student.sms.edu" },
    update: { role: "STUDENT" },
    create: {
      name: "Maya Patel",
      email: "maya.patel@student.sms.edu",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  // 4. Seed initial Students linked to Departments
  const studentData = [
    {
      studentId: "STU-2026-001",
      firstName: "Maya",
      lastName: "Patel",
      email: "maya.patel@student.sms.edu",
      phone: "+1-555-0101",
      gender: "FEMALE",
      dateOfBirth: new Date("2004-03-14"),
      enrollmentDate: new Date("2026-09-01"),
      status: "ACTIVE",
      departmentId: departments.CS.id,
      userId: demoStudentUser.id,
    },
    {
      studentId: "STU-2026-002",
      firstName: "Liam",
      lastName: "O'Connor",
      email: "liam.oconnor@student.sms.edu",
      phone: "+1-555-0102",
      gender: "MALE",
      dateOfBirth: new Date("2003-11-22"),
      enrollmentDate: new Date("2026-09-02"),
      status: "ACTIVE",
      departmentId: departments.CS.id,
    },
    {
      studentId: "STU-2026-003",
      firstName: "Sofia",
      lastName: "Martinez",
      email: "sofia.martinez@student.sms.edu",
      phone: "+1-555-0103",
      gender: "FEMALE",
      dateOfBirth: new Date("2004-07-08"),
      enrollmentDate: new Date("2026-09-04"),
      status: "ACTIVE",
      departmentId: departments.EE.id,
    },
    {
      studentId: "STU-2026-004",
      firstName: "Noah",
      lastName: "Kim",
      email: "noah.kim@student.sms.edu",
      phone: "+1-555-0104",
      gender: "MALE",
      dateOfBirth: new Date("2002-01-19"),
      enrollmentDate: new Date("2024-09-01"),
      status: "GRADUATED",
      departmentId: departments.BA.id,
    },
    {
      studentId: "STU-2026-005",
      firstName: "Amara",
      lastName: "Okafor",
      email: "amara.okafor@student.sms.edu",
      phone: "+1-555-0105",
      gender: "FEMALE",
      dateOfBirth: new Date("2005-05-30"),
      enrollmentDate: new Date("2026-09-10"),
      status: "ACTIVE",
      departmentId: departments.MATH.id,
    },
    {
      studentId: "STU-2026-006",
      firstName: "Ethan",
      lastName: "Wright",
      email: "ethan.wright@student.sms.edu",
      phone: "+1-555-0106",
      gender: "MALE",
      dateOfBirth: new Date("2003-08-12"),
      enrollmentDate: new Date("2025-01-15"),
      status: "INACTIVE",
      departmentId: departments.EE.id,
    },
    {
      studentId: "STU-2026-007",
      firstName: "Chloe",
      lastName: "Chen",
      email: "chloe.chen@student.sms.edu",
      phone: "+1-555-0107",
      gender: "FEMALE",
      dateOfBirth: new Date("2004-12-03"),
      enrollmentDate: new Date("2026-09-12"),
      status: "ACTIVE",
      departmentId: departments.CS.id,
    },
    {
      studentId: "STU-2026-008",
      firstName: "Daniel",
      lastName: "Hassan",
      email: "daniel.hassan@student.sms.edu",
      phone: "+1-555-0108",
      gender: "MALE",
      dateOfBirth: new Date("2004-06-25"),
      enrollmentDate: new Date("2026-09-14"),
      status: "ACTIVE",
      departmentId: departments.BA.id,
    },
  ];

  for (const student of studentData) {
    await prisma.student.upsert({
      where: { studentId: student.studentId },
      update: student.userId ? { userId: student.userId } : {},
      create: student,
    });
  }
  console.log(`Seeded ${studentData.length} students (demo student: maya.patel@student.sms.edu).`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
