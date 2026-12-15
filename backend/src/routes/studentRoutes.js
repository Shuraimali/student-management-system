import { Router } from "express";
import {
  createStudent,
  deleteStudent,
  getMyProfile,
  getStudentById,
  getStudents,
  updateMyProfile,
  updateStudent,
} from "../controllers/studentController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth);

// Student self-service routes (must be declared before /:id)
router.get("/me", requireRole("STUDENT"), getMyProfile);
router.put("/me", requireRole("STUDENT"), updateMyProfile);

// Admin management routes
router.get("/", requireRole("ADMIN"), getStudents);
router.get("/:id", requireRole("ADMIN"), getStudentById);
router.post("/", requireRole("ADMIN"), createStudent);
router.put("/:id", requireRole("ADMIN"), updateStudent);
router.delete("/:id", requireRole("ADMIN"), deleteStudent);

export default router;
