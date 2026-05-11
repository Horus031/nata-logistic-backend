import multer from "multer";
import { FILE_CONFIG } from "../constants/file-config.js";

// Configure multer to use memory storage (we'll save files manually)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: FILE_CONFIG.MAX_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split(".").pop().toLowerCase();

    if (!FILE_CONFIG.ALLOWED_FORMATS.includes(ext)) {
      return cb(
        new Error(
          `File type not allowed. Allowed types: ${FILE_CONFIG.ALLOWED_FORMATS.join(", ")}`
        )
      );
    }

    cb(null, true);
  },
});

// Single file upload middleware
export const uploadSingleFile = upload.single("file");

// Multiple files upload middleware
export const uploadMultipleFiles = upload.array("files", 10);

export default upload;
