import db from "../db/connect.js";
import { logger } from "../utils/logger.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const costNormService = {
  /**
   * Create a new cost norm
   */
  createCostNorm: (userId, feeCode, feeName, feeType, unit, price) => {
    try {
      const checkStmt = db.prepare(
        "SELECT id FROM cost_norms WHERE fee_code = ? AND is_deleted = 0"
      );
      const existing = checkStmt.get(feeCode);

      if (existing) {
        throw new BadRequestException(`Mã phí ${feeCode} đã tồn tại`);
      }

      const insertStmt = db.prepare(`
        INSERT INTO cost_norms (fee_code, fee_name, fee_type, unit, price, created_by)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      const result = insertStmt.run(feeCode, feeName, feeType, unit, price, userId);

      logger.logAction("COST_NORM_CREATE", userId, "cost_norm", {
        costNormId: result.lastInsertRowid,
        fee_code: feeCode,
        price,
      });

      return {
        id: result.lastInsertRowid,
        fee_code: feeCode,
        fee_name: feeName,
        fee_type: feeType,
        unit,
        price,
        created_by: userId,
        created_at: new Date(),
      };
    } catch (error) {
      logger.error("Cost norm creation failed", {
        userId,
        fee_code: feeCode,
        error: error.message,
      });
      throw error instanceof BadRequestException
        ? error
        : new BadRequestException("Không thể tạo Cost Norm: " + error.message);
    }
  },

  /**
   * Get all cost norms
   */
  getAllCostNorms: (filters = {}) => {
    try {
      let query = "SELECT * FROM cost_norms WHERE is_deleted = 0";
      const params = [];

      if (filters.feeType) {
        query += " AND fee_type = ?";
        params.push(filters.feeType);
      }

      if (filters.search) {
        query += " AND (fee_code LIKE ? OR fee_name LIKE ?)";
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm);
      }

      query += " ORDER BY fee_code ASC";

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
      logger.error("Get cost norms failed", { error: error.message });
      throw new BadRequestException("Không thể lấy danh sách Cost Norm");
    }
  },

  /**
   * Get cost norm by ID
   */
  getCostNormById: (costNormId) => {
    try {
      const stmt = db.prepare("SELECT * FROM cost_norms WHERE id = ? AND is_deleted = 0");
      const norm = stmt.get(costNormId);

      if (!norm) {
        throw new BadRequestException("Cost Norm không tồn tại");
      }

      return norm;
    } catch (error) {
      logger.error("Get cost norm failed", { costNormId, error: error.message });
      throw error;
    }
  },

  /**
   * Get cost norm by fee code
   */
  getCostNormByFeeCode: (feeCode) => {
    try {
      const stmt = db.prepare(
        "SELECT * FROM cost_norms WHERE fee_code = ? AND is_deleted = 0"
      );
      const norm = stmt.get(feeCode);

      if (!norm) {
        throw new BadRequestException(`Cost Norm với mã phí ${feeCode} không tồn tại`);
      }

      return norm;
    } catch (error) {
      logger.error("Get cost norm by fee code failed", {
        fee_code: feeCode,
        error: error.message,
      });
      throw error;
    }
  },

  /**
   * Update cost norm price
   */
  updateCostNormPrice: (costNormId, newPrice, userId) => {
    try {
      const norm = costNormService.getCostNormById(costNormId);
      const oldPrice = norm.price;

      const updateStmt = db.prepare(`
        UPDATE cost_norms
        SET price = ?, updated_at = CURRENT_TIMESTAMP, updated_by = ?
        WHERE id = ?
      `);

      updateStmt.run(newPrice, userId, costNormId);

      logger.logAction("COST_NORM_UPDATE_PRICE", userId, "cost_norm", {
        costNormId,
        fee_code: norm.fee_code,
        oldPrice,
        newPrice,
      });

      return costNormService.getCostNormById(costNormId);
    } catch (error) {
      logger.error("Update cost norm price failed", {
        costNormId,
        error: error.message,
      });
      throw error instanceof BadRequestException
        ? error
        : new BadRequestException("Không thể cập nhật Cost Norm");
    }
  },

  /**
   * Update full cost norm
   */
  updateCostNorm: (costNormId, updates, userId) => {
    try {
      const norm = costNormService.getCostNormById(costNormId);

      // Check if fee_code is being changed and if new code already exists
      if (updates.fee_code && updates.fee_code !== norm.fee_code) {
        const checkStmt = db.prepare(
          "SELECT id FROM cost_norms WHERE fee_code = ? AND id != ? AND is_deleted = 0"
        );
        const existing = checkStmt.get(updates.fee_code, costNormId);
        if (existing) {
          throw new BadRequestException(
            `Mã phí ${updates.fee_code} đã tồn tại`
          );
        }
      }

      const fields = [];
      const values = [];

      if (updates.fee_code !== undefined) {
        fields.push("fee_code = ?");
        values.push(updates.fee_code);
      }
      if (updates.fee_name !== undefined) {
        fields.push("fee_name = ?");
        values.push(updates.fee_name);
      }
      if (updates.fee_type !== undefined) {
        fields.push("fee_type = ?");
        values.push(updates.fee_type);
      }
      if (updates.unit !== undefined) {
        fields.push("unit = ?");
        values.push(updates.unit);
      }
      if (updates.price !== undefined) {
        fields.push("price = ?");
        values.push(updates.price);
      }

      if (fields.length === 0) {
        return norm;
      }

      fields.push("updated_at = CURRENT_TIMESTAMP");
      fields.push("updated_by = ?");
      values.push(userId);

      const updateStmt = db.prepare(
        `UPDATE cost_norms SET ${fields.join(", ")} WHERE id = ?`
      );
      updateStmt.run(...values, costNormId);

      logger.logAction("COST_NORM_UPDATE", userId, "cost_norm", {
        costNormId,
        updates,
      });

      return costNormService.getCostNormById(costNormId);
    } catch (error) {
      logger.error("Update cost norm failed", {
        costNormId,
        error: error.message,
      });
      throw error instanceof BadRequestException
        ? error
        : new BadRequestException("Không thể cập nhật Cost Norm");
    }
  },

  /**
   * Delete cost norm (soft delete)
   */
  deleteCostNorm: (costNormId, userId) => {
    try {
      const norm = costNormService.getCostNormById(costNormId);

      const deleteStmt = db.prepare(`
        UPDATE cost_norms
        SET is_deleted = 1, deleted_by = ?, deleted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `);

      deleteStmt.run(userId, costNormId);

      logger.logDelete(userId, "cost_norm", costNormId);

      return { success: true, message: "Cost Norm đã được xoá" };
    } catch (error) {
      logger.error("Delete cost norm failed", {
        costNormId,
        userId,
        error: error.message,
      });
      throw error;
    }
  },

  /**
   * Calculate total cost for a job based on applicable norms
   */
  calculateJobCosts: (jobData, norms = null) => {
    try {
      // If norms not provided, fetch all active norms
      const applicableNorms = norms || costNormService.getAllCostNorms();

      const costs = {
        items: [],
        subtotal: 0,
        total: 0,
      };

      // Apply norms based on job characteristics
      applicableNorms.forEach((norm) => {
        let applicable = false;
        let quantity = 1;

        // Determine if norm applies to this job
        if (norm.fee_type === "per_container" && jobData.container_quantity) {
          applicable = true;
          quantity = jobData.container_quantity;
        } else if (norm.fee_type === "per_job") {
          applicable = true;
          quantity = 1;
        } else if (
          norm.fee_type === "inspection_lane" &&
          jobData.inspection_lane === norm.unit
        ) {
          applicable = true;
          quantity = 1;
        } else if (
          norm.fee_type === "import_export" &&
          jobData.import_export_type === norm.unit
        ) {
          applicable = true;
          quantity = 1;
        }

        if (applicable) {
          const itemCost = norm.price * quantity;
          costs.items.push({
            fee_code: norm.fee_code,
            fee_name: norm.fee_name,
            unit_price: norm.price,
            quantity,
            total: itemCost,
          });
          costs.subtotal += itemCost;
        }
      });

      costs.total = costs.subtotal;

      return costs;
    } catch (error) {
      logger.error("Calculate job costs failed", { error: error.message });
      return {
        items: [],
        subtotal: 0,
        total: 0,
      };
    }
  },
};

export default costNormService;
