import db from "../../db/connect.js";
import { BadRequestException } from "../helpers/exception.helper.js";

// Factory function that returns middleware
// Phải có protect ở trước để biết được ai gọi api này và có quyền gì
export const checkPermission = (method, endpoint) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        throw new BadRequestException(
          "Không có user ở protect, hãy thêm protect ở trước",
        );
      }

      if (Number(user.role_id) === 1) {
        return next();
      }

      const findRoleStmt = db.prepare(`
        SELECT id
        FROM roles
        WHERE id = ? AND is_deleted = 0
        LIMIT 1
      `);
      const roleRecord = findRoleStmt.get(user.role_id);

      if (!roleRecord) {
        throw new BadRequestException("Không tìm thấy vai trò của người dùng");
      }

      const findPermissionStmt = db.prepare(`
        SELECT 1
        FROM role_permissions rp
        JOIN permissions p ON p.id = rp.permission_id
        WHERE rp.role_id = ?
          AND rp.is_deleted = 0
          AND p.is_deleted = 0
          AND p.is_active = 1
          AND UPPER(p.method) = UPPER(?)
          AND p.endpoint = ?
        LIMIT 1
      `);
      const rolePermission = findPermissionStmt.get(roleRecord.id, method, endpoint);

      if (!rolePermission) {
        console.log({
          method,
          endpoint,
          roleId: roleRecord.id,
        });
        throw new BadRequestException("Người dùng không đủ quyền");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
