import express from "express";
import { protect } from "../common/middlewares/protect.middleware.js";
import { checkPermission } from "../common/middlewares/check-permission.middleware.js";
import costNormController from "../controllers/cost-norm.controller.js";

const router = express.Router();

// All cost norm routes require authentication
router.use(protect);

// Create cost norm
router.post(
  "/",
  checkPermission("POST", "/api/cost-norms"),
  costNormController.createCostNorm
);

// Get all cost norms
router.get("/", costNormController.getAllCostNorms);

// Get cost norm by fee code
router.get("/fee-code/:feeCode", costNormController.getCostNormByFeeCode);

// Get cost norm by ID
router.get("/:costNormId", costNormController.getCostNormById);

// Update cost norm price
router.patch(
  "/:costNormId/price",
  checkPermission("PATCH", "/api/cost-norms/:costNormId/price"),
  costNormController.updateCostNormPrice
);

// Update full cost norm
router.patch(
  "/:costNormId",
  checkPermission("PATCH", "/api/cost-norms/:costNormId"),
  costNormController.updateCostNorm
);

// Delete cost norm
router.delete(
  "/:costNormId",
  checkPermission("DELETE", "/api/cost-norms/:costNormId"),
  costNormController.deleteCostNorm
);

export default router;
