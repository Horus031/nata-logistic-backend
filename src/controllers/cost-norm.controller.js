import costNormService from "../services/cost-norm.service.js";
import { filterCostNormResponse } from "../utils/response-filter.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const costNormController = {
  /**
   * POST /api/cost-norms
   * Create new cost norm
   */
  createCostNorm: (req, res, next) => {
    try {
      const { feeCode, feeName, feeType, unit, price } = req.body;

      if (!feeCode || !feeName || !feeType || !price) {
        throw new BadRequestException("Tất cả các trường là bắt buộc");
      }

      const norm = costNormService.createCostNorm(
        req.user.id,
        feeCode,
        feeName,
        feeType,
        unit,
        parseFloat(price)
      );

      res.status(201).json({
        success: true,
        message: "Cost Norm tạo thành công",
        data: filterCostNormResponse(norm),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/cost-norms
   * Get all cost norms with filters
   */
  getAllCostNorms: (req, res, next) => {
    try {
      const filters = {
        feeType: req.query.feeType,
        search: req.query.search,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        offset: req.query.offset ? parseInt(req.query.offset) : 0,
      };

      const norms = costNormService.getAllCostNorms(filters);

      res.status(200).json({
        success: true,
        message: "Danh sách Cost Norm lấy thành công",
        data: norms.map(filterCostNormResponse),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/cost-norms/:costNormId
   * Get cost norm by ID
   */
  getCostNormById: (req, res, next) => {
    try {
      const norm = costNormService.getCostNormById(req.params.costNormId);

      res.status(200).json({
        success: true,
        message: "Cost Norm lấy thành công",
        data: filterCostNormResponse(norm),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/cost-norms/fee-code/:feeCode
   * Get cost norm by fee code
   */
  getCostNormByFeeCode: (req, res, next) => {
    try {
      const norm = costNormService.getCostNormByFeeCode(req.params.feeCode);

      res.status(200).json({
        success: true,
        message: "Cost Norm lấy thành công",
        data: filterCostNormResponse(norm),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/cost-norms/:costNormId/price
   * Update cost norm price
   */
  updateCostNormPrice: (req, res, next) => {
    try {
      const { price } = req.body;

      if (!price) {
        throw new BadRequestException("Giá mới không được để trống");
      }

      const norm = costNormService.updateCostNormPrice(
        req.params.costNormId,
        parseFloat(price),
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: "Giá Cost Norm cập nhật thành công",
        data: filterCostNormResponse(norm),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/cost-norms/:costNormId
   * Update full cost norm
   */
  updateCostNorm: (req, res, next) => {
    try {
      const updates = {};

      if (req.body.feeCode) updates.fee_code = req.body.feeCode;
      if (req.body.feeName) updates.fee_name = req.body.feeName;
      if (req.body.feeType) updates.fee_type = req.body.feeType;
      if (req.body.unit) updates.unit = req.body.unit;
      if (req.body.price) updates.price = parseFloat(req.body.price);

      if (Object.keys(updates).length === 0) {
        throw new BadRequestException("Không có trường nào để cập nhật");
      }

      const norm = costNormService.updateCostNorm(
        req.params.costNormId,
        updates,
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: "Cost Norm cập nhật thành công",
        data: filterCostNormResponse(norm),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/cost-norms/:costNormId
   * Delete cost norm (soft delete)
   */
  deleteCostNorm: (req, res, next) => {
    try {
      const result = costNormService.deleteCostNorm(
        req.params.costNormId,
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default costNormController;
