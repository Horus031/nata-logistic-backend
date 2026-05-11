import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGS_DIR = path.join(__dirname, "../../logs");

// Ensure logs directory exists
if (!fs.existsSync(LOGS_DIR)) {
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

const LOG_LEVELS = {
  INFO: "INFO",
  ERROR: "ERROR",
  WARN: "WARN",
  ACTION: "ACTION", // For security-relevant actions
};

const getLogFile = (level) => {
  const date = new Date().toISOString().split("T")[0];
  return path.join(LOGS_DIR, `${level.toLowerCase()}-${date}.log`);
};

const formatLog = (level, message, data = {}) => {
  const timestamp = new Date().toISOString();
  return JSON.stringify({
    timestamp,
    level,
    message,
    ...data,
  });
};

const writeLog = (level, message, data) => {
  const logFile = getLogFile(level);
  const logEntry = formatLog(level, message, data);
  fs.appendFileSync(logFile, logEntry + "\n", "utf8");

  // Also console log for development
  if (process.env.NODE_ENV !== "production") {
    console.log(`[${level}] ${message}`, data);
  }
};

export const logger = {
  info: (message, data) => writeLog(LOG_LEVELS.INFO, message, data),

  error: (message, data) => writeLog(LOG_LEVELS.ERROR, message, data),

  warn: (message, data) => writeLog(LOG_LEVELS.WARN, message, data),

  // Security-relevant action logging
  logAction: (action, userId, resource, details = {}) => {
    writeLog(LOG_LEVELS.ACTION, action, {
      userId,
      resource,
      ...details,
    });
  },

  // Specific action loggers
  logRegister: (email) =>
    logger.logAction("USER_REGISTER", null, "user", { email }),

  logLogin: (userId, email) =>
    logger.logAction("USER_LOGIN", userId, "user", { email }),

  logUpload: (userId, fileName, fileSize) =>
    logger.logAction("FILE_UPLOAD", userId, "file", { fileName, fileSize }),

  logDelete: (userId, resourceType, resourceId) =>
    logger.logAction("RESOURCE_DELETE", userId, resourceType, { resourceId }),

  logProcess: (userId, jobId, status, processingTime, error = null) =>
    logger.logAction("JOB_PROCESS", userId, "job", {
      jobId,
      status,
      processingTime,
      error,
    }),

  logPermissionDenied: (userId, endpoint, method) =>
    logger.logAction("PERMISSION_DENIED", userId, "api", {
      endpoint,
      method,
    }),
};

export default logger;
