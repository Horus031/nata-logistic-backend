import jobService from "./job.service.js";
import db from "../db/connect.js";
import { logger } from "../utils/logger.js";

export const dashboardService = {
  /**
   * Get dashboard statistics
   */
  getDashboardStats: () => {
    try {
      const totalJobs = jobService.getTotalJobs();
      const processedJobs = jobService.getTotalProcessedJobs();
      const jobsByStatus = jobService.countJobsByStatus();

      const customsSheetStmt = db.prepare(
        "SELECT COUNT(*) as total FROM customs_sheets WHERE is_deleted = 0"
      );
      const customsSheetsResult = customsSheetStmt.get();
      const totalCustomsSheets = customsSheetsResult?.total || 0;

      return {
        summary: {
          totalJobs,
          processedJobs,
          totalCustomsSheets,
        },
        jobsByStatus: {
          pending: jobsByStatus.pending || 0,
          processing: jobsByStatus.processing || 0,
          completed: jobsByStatus.completed || 0,
          failed: jobsByStatus.failed || 0,
        },
        timestamp: new Date(),
      };
    } catch (error) {
      logger.error("Get dashboard stats failed", { error: error.message });
      return {
        summary: {
          totalJobs: 0,
          processedJobs: 0,
          totalCustomsSheets: 0,
        },
        jobsByStatus: {
          pending: 0,
          processing: 0,
          completed: 0,
          failed: 0,
        },
        timestamp: new Date(),
      };
    }
  },

  /**
   * Get recent jobs (for dashboard display)
   */
  getRecentJobs: (limit = 5) => {
    try {
      const stmt = db.prepare(`
        SELECT id, name, declaration_number, status, processing_time, created_at
        FROM jobs
        WHERE is_deleted = 0
        ORDER BY created_at DESC
        LIMIT ?
      `);

      return stmt.all(limit);
    } catch (error) {
      logger.error("Get recent jobs failed", { error: error.message });
      return [];
    }
  },

  /**
   * Get average processing time
   */
  getAverageProcessingTime: () => {
    try {
      const stmt = db.prepare(`
        SELECT AVG(processing_time) as avg_time
        FROM jobs
        WHERE is_deleted = 0 AND status = ?
      `);

      const result = stmt.get("completed");
      return result?.avg_time || 0;
    } catch (error) {
      logger.error("Get average processing time failed", { error: error.message });
      return 0;
    }
  },

  /**
   * Get processing statistics
   */
  getProcessingStats: () => {
    try {
      const completedStmt = db.prepare(`
        SELECT COUNT(*) as count, AVG(processing_time) as avg_time
        FROM jobs
        WHERE is_deleted = 0 AND status = ?
      `);

      const failedStmt = db.prepare(`
        SELECT COUNT(*) as count
        FROM jobs
        WHERE is_deleted = 0 AND status = ?
      `);

      const completed = completedStmt.get("completed");
      const failed = failedStmt.get("failed");

      return {
        completedJobs: completed?.count || 0,
        failedJobs: failed?.count || 0,
        avgProcessingTime: completed?.avg_time || 0,
        successRate:
          completed && failed
            ? (
                (completed.count / (completed.count + failed.count)) *
                100
              ).toFixed(2)
            : 0,
      };
    } catch (error) {
      logger.error("Get processing stats failed", { error: error.message });
      return {
        completedJobs: 0,
        failedJobs: 0,
        avgProcessingTime: 0,
        successRate: 0,
      };
    }
  },
};

export default dashboardService;
