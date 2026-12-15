import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";

const app = express();

// Allow requests from the React Vite dev server
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Parse incoming JSON payloads
app.use(express.json());

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Student Management API is running",
  });
});

// Feature routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/students", studentRoutes);

// 404 & global error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
