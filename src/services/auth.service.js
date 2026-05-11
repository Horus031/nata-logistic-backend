import {
  BadRequestException,
  UnauthorizedException,
} from "../common/helpers/exception.helper.js";
import db from "../db/connect.js";
import bcrypt from "bcrypt";
import tokenService from "./token.service.js";

export const authService = {
  register: async function (req) {
    const { email, password, fullName, full_name } = req.body;
    const resolvedFullName = fullName || full_name;

    if (!resolvedFullName) {
      throw new BadRequestException("fullName is required");
    }

    const findUserStmt = db.prepare("SELECT * FROM users WHERE email = ?");
    const userExists = findUserStmt.get(email);

    if (userExists) {
      throw new BadRequestException("User already exists");
    }

    // hash: băm
    const hashPassword = bcrypt.hashSync(password, 10);

    const insertUserStmt = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, role_id)
      VALUES (?, ?, ?, ?)
    `);
    insertUserStmt.run(resolvedFullName, email, hashPassword, 2);

    console.log({ email, password, fullName: resolvedFullName, userExists });

    return true;
  },

  login: async function (req) {
    const { email, password } = req.body;

    const findUserStmt = db.prepare("SELECT * FROM users WHERE email = ?");
    const userExists = findUserStmt.get(email);

    if (!userExists) {
      throw new BadRequestException("User not exists, please register");
    }

    if (!userExists.password_hash) {
      throw new BadRequestException(
        "Vui lòng đăng nhập bằng Google để cập nhật mật khẩu",
      );
    }

    const isCorrectPassword = bcrypt.compareSync(
      password,
      userExists.password_hash,
    );

    if (!isCorrectPassword) {
      throw new BadRequestException("Password is incorrect");
    }

    const tokens = tokenService.createTokens(userExists.id);

    // sendMail("vominhnghia1878@gmail.com", "Cảnh báo đăng nhập")

    return tokens;
  },

  getInfo: async function (req) {
    delete req.user.password_hash;
    return req.user;
  },

  googleCallback: async function (req) {
    const { accessToken, refreshToken } = tokenService.createTokens(
      req.user.id,
    );
    console.log({ accessToken, refreshToken });
    return `http://localhost:3000/login-callback?accessToken=${accessToken}&refreshToken=${refreshToken}`;
  },

  refreshToken: async function (req) {
    const { accessToken, refreshToken } = req.body;

    const decodeAccessToken = tokenService.verifyAccessToken(accessToken, {
      ignoreExpiration: true,
    });

    const decodeRefreshToken = tokenService.verifyRefreshToken(refreshToken);

    if (decodeAccessToken.userId !== decodeRefreshToken.userId) {
      throw new UnauthorizedException("Token không hợp lệ");
    }

    const findUserStmt = db.prepare("SELECT * FROM users WHERE id = ?");
    const userExists = findUserStmt.get(decodeAccessToken.userId);

    if (!userExists) {
      throw new UnauthorizedException("User không hợp lệ");
    }

    // Trường hợp 1: Trả 2 cặp token
    const tokens = tokenService.createTokens(userExists.id);

    // Trường hợp 2: Chỉ trả access token mới

    console.log({
      accessToken,
      refreshToken,
      decodeAccessToken,
      decodeRefreshToken,
    });

    return tokens;
  },

  create: async function (req) {
    return `This action create`;
  },

  findAll: async function (req) {
    return `This action returns all auth`;
  },

  findOne: async function (req) {
    return `This action returns a id: ${req.params.id} auth`;
  },

  update: async function (req) {
    return `This action updates a id: ${req.params.id} auth`;
  },

  remove: async function (req) {
    return `This action removes a id: ${req.params.id} auth`;
  },
};
