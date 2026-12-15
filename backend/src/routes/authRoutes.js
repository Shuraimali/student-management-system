import { Router } from "express";
import {
  getMe,
  getPublicDepartments,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.get("/departments", getPublicDepartments);
router.get("/me", requireAuth, getMe);
router.post("/logout", requireAuth, logout);

export default router;
