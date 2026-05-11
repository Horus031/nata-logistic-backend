import { FILE_CONFIG } from "../constants/file-config.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const validateFile = (file) => {
  if (!file) {
    throw new BadRequestException("File không được để trống");
  }

  const fileExt = file.originalname.split(".").pop().toLowerCase();

  // Validate file type
  if (!FILE_CONFIG.ALLOWED_FORMATS.includes(fileExt)) {
    throw new BadRequestException(
      `Chỉ hỗ trợ các file định dạng: ${FILE_CONFIG.ALLOWED_FORMATS.join(", ")}`
    );
  }

  // Validate file size
  if (file.size > FILE_CONFIG.MAX_FILE_SIZE) {
    throw new BadRequestException(
      `Kích thước file không được vượt quá ${FILE_CONFIG.MAX_FILE_SIZE / 1024 / 1024}MB`
    );
  }

  // Validate filename
  const allowedNamePattern = /^[a-zA-Z0-9\-_\.]+$/;
  const baseFileName = file.originalname.replace(`.${fileExt}`, "");
  if (!allowedNamePattern.test(baseFileName)) {
    throw new BadRequestException(
      "Tên file không hợp lệ. Chỉ cho phép chữ, số, dấu gạch ngang, gạch dưới và dấu chấm"
    );
  }

  return true;
};

export const generateUniqueFileName = (originalName) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const ext = originalName.split(".").pop();
  return `${timestamp}-${random}.${ext}`;
};
