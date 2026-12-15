import { AppError } from "./AppError.js";

const VALID_GENDERS = new Set(["MALE", "FEMALE", "OTHER"]);
const VALID_STATUSES = new Set(["ACTIVE", "INACTIVE", "GRADUATED"]);

/**
 * Parses a route or query parameter into a positive integer ID.
 */
export function parsePositiveInt(value, label = "ID") {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`Invalid ${label}. Must be a positive integer.`, 400);
  }
  return parsed;
}

/**
 * Parses an optional ISO date string into a Date object (or null if empty).
 */
export function parseOptionalDate(value, label = "date") {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`Invalid ${label}. Please provide a valid date.`, 400);
  }
  return date;
}

/**
 * Validates a password when creating a portal user account.
 */
export function validatePassword(password, required = true) {
  if (!password || typeof password !== "string" || !password.trim()) {
    if (required) {
      throw new AppError("Password is required.", 400);
    }
    return null;
  }

  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters long.", 400);
  }

  return password;
}

/**
 * Validates and normalizes department payload fields.
 */
export function normalizeDepartmentInput(body) {
  const code = body?.code?.trim().toUpperCase();
  const name = body?.name?.trim();
  const description = body?.description?.trim() || null;
  const headOfDept = body?.headOfDept?.trim() || null;

  if (!code || !name) {
    throw new AppError("Department code and name are required.", 400);
  }

  if (code.length > 16) {
    throw new AppError("Department code must be 16 characters or fewer.", 400);
  }

  return { code, name, description, headOfDept };
}

/**
 * Validates and normalizes student payload fields (used by Admin CRUD & Registration).
 */
export function normalizeStudentInput(body) {
  const studentId = body?.studentId?.trim().toUpperCase();
  const firstName = body?.firstName?.trim();
  const lastName = body?.lastName?.trim();
  const email = body?.email?.trim().toLowerCase();
  const phone = body?.phone?.trim() || null;
  const gender = (body?.gender || "OTHER").toUpperCase();
  const status = (body?.status || "ACTIVE").toUpperCase();
  const departmentId = parsePositiveInt(body?.departmentId, "departmentId");
  const dateOfBirth = parseOptionalDate(body?.dateOfBirth, "dateOfBirth");
  const enrollmentDate =
    parseOptionalDate(body?.enrollmentDate, "enrollmentDate") || new Date();

  if (!studentId || !firstName || !lastName || !email) {
    throw new AppError(
      "Student ID, first name, last name, email, and department are required.",
      400
    );
  }

  if (!VALID_GENDERS.has(gender)) {
    throw new AppError("Gender must be MALE, FEMALE, or OTHER.", 400);
  }

  if (!VALID_STATUSES.has(status)) {
    throw new AppError("Status must be ACTIVE, INACTIVE, or GRADUATED.", 400);
  }

  return {
    studentId,
    firstName,
    lastName,
    email,
    phone,
    gender,
    status,
    departmentId,
    dateOfBirth,
    enrollmentDate,
  };
}

/**
 * Validates personal fields a logged-in student is allowed to edit on their own profile.
 */
export function normalizeStudentSelfUpdate(body) {
  const firstName = body?.firstName?.trim();
  const lastName = body?.lastName?.trim();
  const phone = body?.phone?.trim() || null;
  const gender = (body?.gender || "OTHER").toUpperCase();
  const dateOfBirth = parseOptionalDate(body?.dateOfBirth, "dateOfBirth");

  if (!firstName || !lastName) {
    throw new AppError("First name and last name are required.", 400);
  }

  if (!VALID_GENDERS.has(gender)) {
    throw new AppError("Gender must be MALE, FEMALE, or OTHER.", 400);
  }

  return {
    firstName,
    lastName,
    phone,
    gender,
    dateOfBirth,
  };
}
