import db from "../db/connect.js";
import { logger } from "../utils/logger.js";
import {
  BadRequestException,
  UnauthorizedException,
} from "../common/helpers/exception.helper.js";
import { JOB_STATUS } from "../constants/file-config.js";

export const jobService = {
  /**
   * Create a new job from parsed declaration data
   */
  createJob: (userId, declaration, filePath) => {
    try {
      const insertStmt = db.prepare(`
        INSERT INTO jobs (
          name, declaration_number, importer_name, exporter_name,
          declaration_type, transport_mode, container_quantity,
          container_size, unloading_location, hs_code, inspection_code,
          certificate_of_origin, pod, pol, status, file_path, uploaded_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = insertStmt.run(
        declaration.job_name || `Job-${declaration.declaration_number}`,
        declaration.declaration_number,
        declaration.importer_name,
        declaration.exporter_name,
        declaration.declaration_type,
        declaration.transport_mode,
        declaration.container_quantity || 0,
        declaration.container_size,
        declaration.unloading_location,
        declaration.hs_code,
        declaration.inspection_code,
        declaration.certificate_of_origin,
        declaration.pod,
        declaration.pol,
        JOB_STATUS.PENDING,
        filePath,
        userId
      );

      logger.logAction("JOB_CREATE", userId, "job", {
        jobId: result.lastInsertRowid,
        declaration_number: declaration.declaration_number,
      });

      return {
        id: result.lastInsertRowid,
        ...declaration,
        status: JOB_STATUS.PENDING,
      };
    } catch (error) {
      logger.error("Job creation failed", {
        userId,
        declaration_number: declaration.declaration_number,
        error: error.message,
      });
      throw new BadRequestException("Không thể tạo Job: " + error.message);
    }
  },

  /**
   * Get all jobs with optional filtering
   */
  getAllJobs: (filters = {}) => {
    try {
      let query = "SELECT * FROM jobs WHERE is_deleted = 0";
      const params = [];

      if (filters.status) {
        query += " AND status = ?";
        params.push(filters.status);
      }

      if (filters.uploadedBy) {
        query += " AND uploaded_by = ?";
        params.push(filters.uploadedBy);
      }

      query += " ORDER BY created_at DESC";
      if (filters.limit) {
        query += " LIMIT ?";
        params.push(filters.limit);
      }
      if (filters.offset) {
        query += " OFFSET ?";
        params.push(filters.offset);
      }

      const stmt = db.prepare(query);
      return stmt.all(...params);
    } catch (error) {
      logger.error("Get jobs failed", { error: error.message });
      throw new BadRequestException("Không thể lấy danh sách Job");
    }
  },

  /**
   * Get job by ID
   */
  getJobById: (jobId) => {
    try {
      const stmt = db.prepare("SELECT * FROM jobs WHERE id = ? AND is_deleted = 0");
      const job = stmt.get(jobId);

      if (!job) {
        throw new BadRequestException("Job không tồn tại");
      }

      return job;
    } catch (error) {
      logger.error("Get job failed", { jobId, error: error.message });
      throw error;
    }
  },

  /**
   * Update job status after processing
   */
  updateJobStatus: (jobId, status, processingTime, errorMsg = null) => {
    try {
      const updateStmt = db.prepare(`
        UPDATE jobs
        SET status = ?, processing_time = ?, error_msg = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      updateStmt.run(status, processingTime, errorMsg, jobId);

      logger.logProcess(null, jobId, status, processingTime, errorMsg);

      return jobService.getJobById(jobId);
    } catch (error) {
      logger.error("Update job status failed", {
        jobId,
        error: error.message,
      });
      throw new BadRequestException("Không thể cập nhật trạng thái Job");
    }
  },

  /**
   * Soft delete a job
   */
  deleteJob: (jobId, userId) => {
    try {
      const job = jobService.getJobById(jobId);

      const deleteStmt = db.prepare(`
        UPDATE jobs
        SET is_deleted = 1, deleted_by = ?, deleted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      deleteStmt.run(userId, jobId);

      logger.logDelete(userId, "job", jobId);

      return { success: true, message: "Job đã được xoá" };
    } catch (error) {
      logger.error("Delete job failed", { jobId, userId, error: error.message });
      throw error;
    }
  },

  /**
   * Count jobs by status
   */
  countJobsByStatus: () => {
    try {
      const stmt = db.prepare(`
        SELECT status, COUNT(*) as count
        FROM jobs
        WHERE is_deleted = 0
        GROUP BY status
      `);

      const results = stmt.all();
      const counts = {};
      results.forEach((row) => {
        counts[row.status] = row.count;
      });

      return counts;
    } catch (error) {
      logger.error("Count jobs by status failed", { error: error.message });
      return {};
    }
  },

  /**
   * Get total number of processed jobs
   */
  getTotalProcessedJobs: () => {
    try {
      const stmt = db.prepare(`
        SELECT COUNT(*) as total
        FROM jobs
        WHERE is_deleted = 0 AND status IN (?, ?)
      `);

      const result = stmt.get(JOB_STATUS.COMPLETED, JOB_STATUS.FAILED);
      return result?.total || 0;
    } catch (error) {
      logger.error("Get total processed jobs failed", { error: error.message });
      return 0;
    }
  },

  /**
   * Get total number of jobs
   */
  getTotalJobs: () => {
    try {
      const stmt = db.prepare("SELECT COUNT(*) as total FROM jobs WHERE is_deleted = 0");
      const result = stmt.get();
      return result?.total || 0;
    } catch (error) {
      logger.error("Get total jobs failed", { error: error.message });
      return 0;
    }
  },
};

export default jobService;
