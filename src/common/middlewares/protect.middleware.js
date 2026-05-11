import tokenService from "../../services/token.service.js";
import db from "../../db/connect.js";
import { UnauthorizedException } from "../helpers/exception.helper.js";

export const protect = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException("Không có authorization");
    }

    const [type, accessToken] = authorization.split(" ");

    if (type !== "Bearer") {
      throw new UnauthorizedException(
        "Type Token Không Hợp lệ, yêu cầu kiểu Bearer",
      );
    }

    if (!accessToken) {
      throw new UnauthorizedException("Accesstoken Chưa hợp lệ");
    }

    const { userId } = tokenService.verifyAccessToken(accessToken);

    const findUserStmt = db.prepare(`
      SELECT id, full_name, email, role_id, created_at, updated_at
      FROM users
      WHERE id = ? AND is_deleted = 0
    `);
    const userExist = findUserStmt.get(userId);

    if (!userExist) {
      throw new UnauthorizedException("Người dùng không hợp lệ");
    }

    userExist.isAdmin = Number(userExist.role_id) === 1;
    req.user = userExist;
    next();
  } catch (error) {
    next(error);
  }
};
