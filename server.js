import express from "express";
import dotenv from "dotenv";
import passport from "passport";
import cors from "cors";
import { appError } from "./src/common/app-error/app-error.js";
import rootRouter from "./src/routers/root.router.js";
import { initStrategyGoogleOauth20 } from "./src/common/passport/google-oauth20.passport.js";
import { PORT } from "./src/common/constants/app.constant.js";

// Load environment variables from .env file
dotenv.config();

const app = express();

// Hàm middleware chuyển dữ liệu về JSON
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173"],
  }),
);

app.use(passport.initialize());
initStrategyGoogleOauth20();
app.use(express.static("public"));

app.use("/api", rootRouter);

app.use(appError);

app.listen(PORT, () => {
  console.log(`Server online at http://localhost:${PORT}`);
});
