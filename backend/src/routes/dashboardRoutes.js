import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/stats", getDashboardStats);

export default router;
