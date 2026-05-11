import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import { checkPermission } from "../common/middlewares/check-permission.middleware.js";
import { uploadSingleFile } from "../common/middlewares/upload.middleware.js";
import jobController from "../controllers/job.controller.js";

const router = express.Router();

// All job routes require authentication
router.use(protect);

// Upload job
router.post(
  "/upload",
  uploadSingleFile,
  checkPermission("POST", "/api/jobs/upload"),
  jobController.uploadJob
);

// Get all jobs
router.get("/", jobController.getAllJobs);

// Get job statistics by status
router.get("/stats/by-status", jobController.getJobsByStatus);

// Get job by ID
router.get("/:jobId", jobController.getJobById);

// Update job status (internal use)
router.patch(
  "/:jobId/status",
  checkPermission("PATCH", "/api/jobs/:jobId/status"),
  jobController.updateJobStatus
);

// Delete job
router.delete(
  "/:jobId",
  checkPermission("DELETE", "/api/jobs/:jobId"),
  jobController.deleteJob
);

export default router;
