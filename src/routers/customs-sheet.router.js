import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import { checkPermission } from "../common/middlewares/check-permission.middleware.js";
import { uploadSingleFile } from "../common/middlewares/upload.middleware.js";
import customsSheetController from "../controllers/customs-sheet.controller.js";

const router = express.Router();

// All customs sheet routes require authentication
router.use(protect);

// Create customs sheet
router.post(
  "/",
  uploadSingleFile,
  checkPermission("POST", "/api/customs-sheets"),
  customsSheetController.createCustomsSheet
);

// Get all customs sheets
router.get("/", customsSheetController.getAllCustomsSheets);

// Get customs sheet by ID
router.get("/:customsSheetId", customsSheetController.getCustomsSheetById);

// Link jobs to customs sheet
router.post(
  "/:customsSheetId/link-jobs",
  checkPermission("POST", "/api/customs-sheets/:customsSheetId/link-jobs"),
  customsSheetController.linkJobsToCustomsSheet
);

// Get linked jobs
router.get("/:customsSheetId/linked-jobs", customsSheetController.getLinkedJobs);

// Get matching results
router.get("/:customsSheetId/results", customsSheetController.getMatchingResults);

// Delete customs sheet
router.delete(
  "/:customsSheetId",
  checkPermission("DELETE", "/api/customs-sheets/:customsSheetId"),
  customsSheetController.deleteCustomsSheet
);

export default router;
