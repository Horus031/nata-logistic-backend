import dashboardService from "../services/dashboard.service.js";
import { BadRequestException } from "../common/helpers/exception.helper.js";

export const dashboardController = {
  /**
   * GET /api/dashboard/stats
   * Get dashboard statistics
   */
  getDashboardStats: (req, res, next) => {
    try {
      const stats = dashboardService.getDashboardStats();
      res.status(200).json({
        success: true,
        message: "Dashboard statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/recent-jobs
   * Get recent jobs for dashboard
   */
  getRecentJobs: (req, res, next) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 5;
      const jobs = dashboardService.getRecentJobs(limit);

      res.status(200).json({
        success: true,
        message: "Recent jobs retrieved successfully",
        data: jobs,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/processing-stats
   * Get processing statistics
   */
  getProcessingStats: (req, res, next) => {
    try {
      const stats = dashboardService.getProcessingStats();
      res.status(200).json({
        success: true,
        message: "Processing statistics retrieved successfully",
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/dashboard/avg-processing-time
   * Get average processing time
   */
  getAverageProcessingTime: (req, res, next) => {
    try {
      const avgTime = dashboardService.getAverageProcessingTime();
      res.status(200).json({
        success: true,
        message: "Average processing time retrieved successfully",
        data: { avgProcessingTime: avgTime },
      });
    } catch (error) {
      next(error);
    }
  },
};

export default dashboardController;
