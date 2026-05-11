import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { FILE_CONFIG } from "../constants/file-config.js";
import { generateUniqueFileName, validateFile } from "../utils/file-validator.js";
import { logger } from "../utils/logger.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Ensure upload directories exist
const ensureUploadDirs = () => {
  const dirs = [
    FILE_CONFIG.UPLOAD_DIR,
    FILE_CONFIG.DECLARATIONS_DIR,
    FILE_CONFIG.CUSTOMS_SHEETS_DIR,
    FILE_CONFIG.RESULTS_DIR,
  ];

  dirs.forEach((dir) => {
    const fullPath = path.join(__dirname, "../../", dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
};

ensureUploadDirs();

export const fileUploadService = {
  // Upload declaration file
  uploadDeclaration: (file, userId) => {
    try {
      validateFile(file);

      const uniqueFileName = generateUniqueFileName(file.originalname);
      const uploadDir = path.join(
        __dirname,
        "../../",
        FILE_CONFIG.DECLARATIONS_DIR
      );
      const filePath = path.join(uploadDir, uniqueFileName);

      fs.writeFileSync(filePath, file.buffer);

      logger.logUpload(userId, file.originalname, file.size);

      return {
        originalName: file.originalname,
        storedName: uniqueFileName,
        path: filePath,
        size: file.size,
        uploadedAt: new Date(),
      };
    } catch (error) {
      logger.error("File upload failed", {
        userId,
        fileName: file?.originalname,
        error: error.message,
      });
      throw error;
    }
  },

  // Upload customs sheet file
  uploadCustomsSheet: (file, userId) => {
    try {
      validateFile(file);

      const uniqueFileName = generateUniqueFileName(file.originalname);
      const uploadDir = path.join(
        __dirname,
        "../../",
        FILE_CONFIG.CUSTOMS_SHEETS_DIR
      );
      const filePath = path.join(uploadDir, uniqueFileName);

      fs.writeFileSync(filePath, file.buffer);

      logger.logUpload(userId, file.originalname, file.size);

      return {
        originalName: file.originalname,
        storedName: uniqueFileName,
        path: filePath,
        size: file.size,
        uploadedAt: new Date(),
      };
    } catch (error) {
      logger.error("Customs sheet upload failed", {
        userId,
        fileName: file?.originalname,
        error: error.message,
      });
      throw error;
    }
  },

  // Upload cost norm file
  uploadCostNorm: (file, userId) => {
    try {
      validateFile(file);

      const uniqueFileName = generateUniqueFileName(file.originalname);
      const uploadDir = path.join(__dirname, "../../", FILE_CONFIG.UPLOAD_DIR);
      const filePath = path.join(uploadDir, uniqueFileName);

      fs.writeFileSync(filePath, file.buffer);

      logger.logUpload(userId, file.originalname, file.size);

      return {
        originalName: file.originalname,
        storedName: uniqueFileName,
        path: filePath,
        size: file.size,
        uploadedAt: new Date(),
      };
    } catch (error) {
      logger.error("Cost norm upload failed", {
        userId,
        fileName: file?.originalname,
        error: error.message,
      });
      throw error;
    }
  },

  // Secure file download - return full path only to authorized users
  getSecureFilePath: (storedFileName, fileType) => {
    if (!storedFileName) {
      throw new BadRequestException("Tên file không hợp lệ");
    }

    // Prevent directory traversal attacks
    if (
      storedFileName.includes("..") ||
      storedFileName.includes("/") ||
      storedFileName.includes("\\")
    ) {
      throw new BadRequestException("Tên file không hợp lệ");
    }

    let dir;
    switch (fileType) {
      case "declaration":
        dir = FILE_CONFIG.DECLARATIONS_DIR;
        break;
      case "customs-sheet":
        dir = FILE_CONFIG.CUSTOMS_SHEETS_DIR;
        break;
      default:
        dir = FILE_CONFIG.UPLOAD_DIR;
    }

    const filePath = path.join(__dirname, "../../", dir, storedFileName);

    // Verify file exists
    if (!fs.existsSync(filePath)) {
      throw new BadRequestException("File không tồn tại");
    }

    return filePath;
  },

  // Delete file
  deleteFile: (storedFileName, fileType) => {
    try {
      const filePath = fileUploadService.getSecureFilePath(
        storedFileName,
        fileType
      );
      fs.unlinkSync(filePath);
      return true;
    } catch (error) {
      logger.error("File deletion failed", {
        fileName: storedFileName,
        error: error.message,
      });
      throw error;
    }
  },
};

export default fileUploadService;
