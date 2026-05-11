import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import { checkPermission } from "../common/middlewares/check-permission.middleware.js";
import { uploadSingleFile } from "../common/middlewares/upload.middleware.js";
import fileController from "../controllers/file.controller.js";

const router = express.Router();

// All file routes require authentication
router.use(protect);

// Upload file
router.post(
  "/upload",
  uploadSingleFile,
  checkPermission("POST", "/api/files/upload"),
  fileController.uploadFile
);

// Download file
router.get("/download/:fileName", fileController.downloadFile);

// Delete file
router.delete(
  "/:fileName",
  checkPermission("DELETE", "/api/files/:fileName"),
  fileController.deleteFile
);

export default router;
