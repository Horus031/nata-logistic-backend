import customsSheetService from "../services/customs-sheet.service.js";
import fileUploadService from "../services/file-upload.service.js";
import { filterCustomsSheetResponse } from "../utils/response-filter.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const customsSheetController = {
  /**
   * POST /api/customs-sheets
   * Create new customs sheet from uploaded file
   */
  createCustomsSheet: (req, res, next) => {
    try {
      if (!req.file) {
        throw new BadRequestException("File không được để trống");
      }

      const userId = req.user.id;
      const { name, totalRows } = req.body;

      if (!name) {
        throw new BadRequestException("Tên Customs Sheet không được để trống");
      }

      if (!totalRows) {
        throw new BadRequestException("Tổng số hàng không được để trống");
      }

      // Upload file
      const uploadedFile = fileUploadService.uploadCustomsSheet(req.file, userId);

      // Create customs sheet
      const sheet = customsSheetService.createCustomsSheet(
        userId,
        name,
        parseInt(totalRows),
        uploadedFile.path
      );

      res.status(201).json({
        success: true,
        message: "Customs Sheet tạo thành công",
        data: filterCustomsSheetResponse(sheet),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/customs-sheets
   * Get all customs sheets
   */
  getAllCustomsSheets: (req, res, next) => {
    try {
      const filters = {
        uploadedBy: req.query.uploadedBy,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        offset: req.query.offset ? parseInt(req.query.offset) : 0,
      };

      const sheets = customsSheetService.getAllCustomsSheets(filters);

      res.status(200).json({
        success: true,
        message: "Danh sách Customs Sheet lấy thành công",
        data: sheets.map(filterCustomsSheetResponse),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/customs-sheets/:customsSheetId
   * Get customs sheet by ID
   */
  getCustomsSheetById: (req, res, next) => {
    try {
      const sheet = customsSheetService.getCustomsSheetById(
        req.params.customsSheetId
      );

      res.status(200).json({
        success: true,
        message: "Customs Sheet lấy thành công",
        data: filterCustomsSheetResponse(sheet),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/customs-sheets/:customsSheetId/link-jobs
   * Link customs sheet to multiple jobs
   */
  linkJobsToCustomsSheet: (req, res, next) => {
    try {
      const { jobIds } = req.body;

      if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) {
        throw new BadRequestException("JobIds không được để trống hoặc không hợp lệ");
      }

      const result = customsSheetService.linkCustomsSheetToJobs(
        req.params.customsSheetId,
        jobIds
      );

      res.status(200).json({
        success: true,
        message: "Jobs liên kết thành công",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/customs-sheets/:customsSheetId/linked-jobs
   * Get jobs linked to customs sheet
   */
  getLinkedJobs: (req, res, next) => {
    try {
      const jobs = customsSheetService.getLinkedJobs(
        req.params.customsSheetId
      );

      res.status(200).json({
        success: true,
        message: "Danh sách Job liên kết lấy thành công",
        data: jobs,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/customs-sheets/:customsSheetId/results
   * Get matching results for customs sheet
   */
  getMatchingResults: (req, res, next) => {
    try {
      const results = customsSheetService.getMatchingResults(
        req.params.customsSheetId
      );

      res.status(200).json({
        success: true,
        message: "Kết quả khớp lấy thành công",
        data: results,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/customs-sheets/:customsSheetId
   * Delete customs sheet (soft delete)
   */
  deleteCustomsSheet: (req, res, next) => {
    try {
      const result = customsSheetService.deleteCustomsSheet(
        req.params.customsSheetId,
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

export default customsSheetController;
