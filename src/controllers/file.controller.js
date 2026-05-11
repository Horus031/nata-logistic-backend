import fileUploadService from "../services/file-upload.service.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";
import fs from "fs";

export const fileController = {
  /**
   * POST /api/files/upload
   * Upload a single file
   */
  uploadFile: (req, res, next) => {
    try {
      if (!req.file) {
        throw new BadRequestException("File không được để trống");
      }

      const fileType = req.body.fileType || "declaration";
      const userId = req.user.id;

      let uploadResult;
      switch (fileType) {
        case "customs-sheet":
          uploadResult = fileUploadService.uploadCustomsSheet(req.file, userId);
          break;
        case "cost-norm":
          uploadResult = fileUploadService.uploadCostNorm(req.file, userId);
          break;
        default:
          uploadResult = fileUploadService.uploadDeclaration(req.file, userId);
      }

      res.status(201).json({
        success: true,
        message: "File upload thành công",
        data: {
          originalName: uploadResult.originalName,
          storedName: uploadResult.storedName,
          size: uploadResult.size,
          uploadedAt: uploadResult.uploadedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/files/download/:fileName
   * Download file (with authorization check)
   */
  downloadFile: (req, res, next) => {
    try {
      const fileType = req.query.type || "declaration";
      const fileName = req.params.fileName;

      const filePath = fileUploadService.getSecureFilePath(fileName, fileType);

      // Check file exists
      if (!fs.existsSync(filePath)) {
        throw new BadRequestException("File không tồn tại");
      }

      // Send file
      res.download(filePath);
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/files/:fileName
   * Delete uploaded file
   */
  deleteFile: (req, res, next) => {
    try {
      const fileType = req.query.type || "declaration";
      const fileName = req.params.fileName;

      const result = fileUploadService.deleteFile(fileName, fileType);

      res.status(200).json({
        success: true,
        message: "File xoá thành công",
        data: { deleted: true },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default fileController;
