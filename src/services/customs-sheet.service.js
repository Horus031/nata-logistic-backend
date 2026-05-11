import db from "../db/connect.js";
import { logger } from "../utils/logger.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";
import fileExtractionService from "./file-extraction.service.js";

export const customsSheetService = {
  /**
   * Create a new customs sheet
   */
  createCustomsSheet: (userId, name, totalRows, filePath) => {
    try {
      const insertStmt = db.prepare(`
        INSERT INTO customs_sheets (name, total_rows, file_path, uploaded_by)
        VALUES (?, ?, ?, ?)
      `);

      const result = insertStmt.run(name, totalRows, filePath, userId);

      logger.logAction("CUSTOMS_SHEET_CREATE", userId, "customs_sheet", {
        customsSheetId: result.lastInsertRowid,
        name,
        totalRows,
      });

      return {
        id: result.lastInsertRowid,
        name,
        total_rows: totalRows,
        matched_rows: 0,
        file_path: filePath,
        uploaded_by: userId,
        created_at: new Date(),
      };
    } catch (error) {
      logger.error("Customs sheet creation failed", {
        userId,
        name,
        error: error.message,
      });
      throw new BadRequestException("Không thể tạo Customs Sheet: " + error.message);
    }
  },

  /**
   * Get all customs sheets
   */
  getAllCustomsSheets: (filters = {}) => {
    try {
      let query = "SELECT * FROM customs_sheets WHERE is_deleted = 0";
      const params = [];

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
      logger.error("Get customs sheets failed", { error: error.message });
      throw new BadRequestException("Không thể lấy danh sách Customs Sheet");
    }
  },

  /**
   * Get customs sheet by ID
   */
  getCustomsSheetById: (customsSheetId) => {
    try {
      const stmt = db.prepare(
        "SELECT * FROM customs_sheets WHERE id = ? AND is_deleted = 0"
      );
      const sheet = stmt.get(customsSheetId);

      if (!sheet) {
        throw new BadRequestException("Customs Sheet không tồn tại");
      }

      return sheet;
    } catch (error) {
      logger.error("Get customs sheet failed", {
        customsSheetId,
        error: error.message,
      });
      throw error;
    }
  },

  /**
   * Update matched rows count
   */
  updateMatchedRows: (customsSheetId, matchedCount) => {
    try {
      const updateStmt = db.prepare(`
        UPDATE customs_sheets
        SET matched_rows = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      updateStmt.run(matchedCount, customsSheetId);

      return customsSheetService.getCustomsSheetById(customsSheetId);
    } catch (error) {
      logger.error("Update matched rows failed", {
        customsSheetId,
        error: error.message,
      });
      throw new BadRequestException("Không thể cập nhật Customs Sheet");
    }
  },

  /**
   * Link customs sheet to jobs
   */
  linkCustomsSheetToJobs: (customsSheetId, jobIds) => {
    try {
      const insertStmt = db.prepare(`
        INSERT INTO customs_sheet_jobs (customs_sheet_id, job_id)
        VALUES (?, ?)
      `);

      const transaction = db.transaction(() => {
        jobIds.forEach((jobId) => {
          insertStmt.run(customsSheetId, jobId);
        });
      });

      transaction();

      logger.logAction(
        "CUSTOMS_SHEET_LINK_JOBS",
        null,
        "customs_sheet",
        {
          customsSheetId,
          jobCount: jobIds.length,
        }
      );

      return {
        success: true,
        customsSheetId,
        linkedJobs: jobIds.length,
      };
    } catch (error) {
      logger.error("Link customs sheet to jobs failed", {
        customsSheetId,
        error: error.message,
      });
      throw new BadRequestException("Không thể liên kết Customs Sheet với Jobs");
    }
  },

  /**
   * Get jobs linked to customs sheet
   */
  getLinkedJobs: (customsSheetId) => {
    try {
      const stmt = db.prepare(`
        SELECT j.* FROM jobs j
        INNER JOIN customs_sheet_jobs csj ON j.id = csj.job_id
        WHERE csj.customs_sheet_id = ? AND j.is_deleted = 0
        ORDER BY j.created_at DESC
      `);

      return stmt.all(customsSheetId);
    } catch (error) {
      logger.error("Get linked jobs failed", {
        customsSheetId,
        error: error.message,
      });
      return [];
    }
  },

  /**
   * Soft delete customs sheet
   */
  deleteCustomsSheet: (customsSheetId, userId) => {
    try {
      const sheet = customsSheetService.getCustomsSheetById(customsSheetId);

      const deleteStmt = db.prepare(`
        UPDATE customs_sheets
        SET is_deleted = 1, deleted_by = ?, deleted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      deleteStmt.run(userId, customsSheetId);

      logger.logDelete(userId, "customs_sheet", customsSheetId);

      return { success: true, message: "Customs Sheet đã được xoá" };
    } catch (error) {
      logger.error("Delete customs sheet failed", {
        customsSheetId,
        userId,
        error: error.message,
      });
      throw error;
    }
  },

  /**
   * Get matching results
   */
  getMatchingResults: (customsSheetId) => {
    try {
      const sheet = customsSheetService.getCustomsSheetById(customsSheetId);
      const linkedJobs = customsSheetService.getLinkedJobs(customsSheetId);

      return {
        customsSheet: sheet,
        matchedJobs: linkedJobs.filter((j) => j.status === "completed"),
        unmatchedJobs: linkedJobs.filter((j) => j.status !== "completed"),
        summary: {
          total: sheet.total_rows,
          matched: sheet.matched_rows,
          unmatched: sheet.total_rows - sheet.matched_rows,
          matchPercentage: ((sheet.matched_rows / sheet.total_rows) * 100).toFixed(2),
        },
      };
    } catch (error) {
      logger.error("Get matching results failed", {
        customsSheetId,
        error: error.message,
      });
      throw error;
    }
  },
};

export default customsSheetService;
