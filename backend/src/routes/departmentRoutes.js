import { Router } from "express";
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from "../controllers/departmentController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth);

// Both Admins and Students can view departments
router.get("/", requireRole("ADMIN", "STUDENT"), getDepartments);

// Only Admins can create, edit, or delete departments
router.post("/", requireRole("ADMIN"), createDepartment);
router.put("/:id", requireRole("ADMIN"), updateDepartment);
router.delete("/:id", requireRole("ADMIN"), deleteDepartment);

export default router;
