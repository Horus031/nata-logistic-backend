import jobService from "../services/job.service.js";
import fileUploadService from "../services/file-upload.service.js";
import fileExtractionService from "../services/file-extraction.service.js";
import { filterJobResponse, filterJobDetailResponse } from "../utils/response-filter.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const jobController = {
  /**
   * POST /api/jobs/upload
   * Upload and create job from declaration file
   */
  uploadJob: (req, res, next) => {
    try {
      if (!req.file) {
        throw new BadRequestException("File không được để trống");
      }

      const userId = req.user.id;

      // Upload file securely
      const uploadedFile = fileUploadService.uploadDeclaration(req.file, userId);

      // Extract declaration data from file
      // Note: This is a placeholder - actual Excel parsing requires xlsx library
      const declaration = {
        job_name: req.body.job_name || req.file.originalname,
        declaration_number: req.body.declaration_number,
        importer_name: req.body.importer_name,
        exporter_name: req.body.exporter_name,
        declaration_type: req.body.declaration_type,
        transport_mode: req.body.transport_mode,
        container_quantity: parseInt(req.body.container_quantity) || 0,
        container_size: req.body.container_size,
        unloading_location: req.body.unloading_location,
        hs_code: req.body.hs_code,
        inspection_code: req.body.inspection_code,
        certificate_of_origin: req.body.certificate_of_origin,
        pod: req.body.pod,
        pol: req.body.pol,
      };

      // Create job
      const job = jobService.createJob(userId, declaration, uploadedFile.path);

      res.status(201).json({
        success: true,
        message: "Job tạo thành công",
        data: filterJobDetailResponse(job),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/jobs
   * Get all jobs with filters
   */
  getAllJobs: (req, res, next) => {
    try {
      const filters = {
        status: req.query.status,
        uploadedBy: req.query.uploadedBy,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        offset: req.query.offset ? parseInt(req.query.offset) : 0,
      };

      const jobs = jobService.getAllJobs(filters);

      res.status(200).json({
        success: true,
        message: "Danh sách Job lấy thành công",
        data: jobs.map(filterJobResponse),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/jobs/:jobId
   * Get job by ID
   */
  getJobById: (req, res, next) => {
    try {
      const job = jobService.getJobById(req.params.jobId);

      res.status(200).json({
        success: true,
        message: "Job lấy thành công",
        data: filterJobDetailResponse(job),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/jobs/:jobId/status
   * Update job status (internal use for processing)
   */
  updateJobStatus: (req, res, next) => {
    try {
      const { status, processingTime, errorMsg } = req.body;

      if (!status) {
        throw new BadRequestException("Status không được để trống");
      }

      const job = jobService.updateJobStatus(
        req.params.jobId,
        status,
        processingTime,
        errorMsg
      );

      res.status(200).json({
        success: true,
        message: "Job status cập nhật thành công",
        data: filterJobDetailResponse(job),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/jobs/:jobId
   * Delete (soft delete) job
   */
  deleteJob: (req, res, next) => {
    try {
      const result = jobService.deleteJob(req.params.jobId, req.user.id);

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/jobs/stats/by-status
   * Get job count by status
   */
  getJobsByStatus: (req, res, next) => {
    try {
      const stats = jobService.countJobsByStatus();

      res.status(200).json({
        success: true,
        message: "Job statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default jobController;
