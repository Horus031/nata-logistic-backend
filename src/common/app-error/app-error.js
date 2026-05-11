import jwt from "jsonwebtoken";
import { statusCodes } from "../helpers/status-code.helper.js";
import { responseError } from "../helpers/function.helper.js";

export const appError = (err, req, res, next) => {
  console.log("Lỗi đặc biệt:", err);

  if (err instanceof jwt.JsonWebTokenError) {
    err.code = statusCodes.UNAUTHORIZED; // 401 => Mã để frontend logout người dùng
  }

  if (err instanceof jwt.TokenExpiredError) {
    console.log("TokenExpiredError");
    err.code = statusCodes.FORBIDDEN; // 403 => Mã để frontend refresh token
  }

  const statusCode = Number.isInteger(err.code) ? err.code : statusCodes.INTERNAL_SERVER_ERROR;
  const response = responseError(err.message, statusCode, err.stack);
  res.status(response.statusCode).json(response);
};
