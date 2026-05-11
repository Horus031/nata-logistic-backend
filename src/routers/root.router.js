import express from "express";
import authRouter from "./auth.router.js";
import dashboardRouter from "./dashboard.router.js";
import jobRouter from "./job.router.js";
import fileRouter from "./file.router.js";
import customsSheetRouter from "./customs-sheet.router.js";
import costNormRouter from "./cost-norm.router.js";

const rootRouter = express.Router();

rootRouter.use("/auth", authRouter);
rootRouter.use("/dashboard", dashboardRouter);
rootRouter.use("/jobs", jobRouter);
rootRouter.use("/files", fileRouter);
rootRouter.use("/customs-sheets", customsSheetRouter);
rootRouter.use("/cost-norms", costNormRouter);

export default rootRouter;
