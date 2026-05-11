import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
} from "../common/constants/app.constant.js";

const tokenService = {
  createTokens: (userId) => {
    // Hạn sử dụng của access token
    // cần được giảm xuống đáng kể
    // để giảm thiểu rủi ro khi bị lộ
    // thời gian hết hạn tồn tại bao nhiêu thì người dùng rủi ro bấy nhiêu
    const accessToken = jwt.sign({ userId: userId }, ACCESS_TOKEN_SECRET, {
      expiresIn: "500s",
    });

    // Hạn sử dụng của refresh token
    const refreshToken = jwt.sign({ userId: userId }, REFRESH_TOKEN_SECRET, {
      expiresIn: "7d",
    });

    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  },

  verifyAccessToken: (accessToken, option) => {
    const decodeAccessToken = jwt.verify(accessToken, ACCESS_TOKEN_SECRET, option);
    return decodeAccessToken;
  },

  verifyRefreshToken: (refreshToken) => {
    const decodeRefreshToken = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET)
    return decodeRefreshToken
  }
};

export default tokenService;
