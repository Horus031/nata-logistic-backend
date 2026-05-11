import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import dashboardController from "../controllers/dashboard.controller.js";

const router = express.Router();

// All dashboard routes require authentication
router.use(protect);

// Dashboard stats
router.get("/stats", dashboardController.getDashboardStats);

// Recent jobs
router.get("/recent-jobs", dashboardController.getRecentJobs);

// Processing statistics
router.get("/processing-stats", dashboardController.getProcessingStats);

// Average processing time
router.get("/avg-processing-time", dashboardController.getAverageProcessingTime);

export default router;
