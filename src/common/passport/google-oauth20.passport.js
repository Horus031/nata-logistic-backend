import { Strategy } from "passport-google-oauth20";
import passport from "passport";

import db from "../../db/connect.js";
import { BadRequestException } from "../helpers/exception.helper.js";
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
} from "../constants/app.constant.js";

export function initStrategyGoogleOauth20() {
  passport.use(
    new Strategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:3001/api/auth/google/callback",
      },
      async function (accessToken, refreshToken, profile, cb) {
        try {
          const email = profile.emails[0].value;
          const fullName = profile.displayName;
          const verified = profile.emails[0].verified;

          if (!verified) {
            throw new BadRequestException("Email chưa verified");
          }

          // Find user by email
          const findUserStmt = db.prepare("SELECT * FROM users WHERE email = ?");
          let userExists = findUserStmt.get(email);

          if (!userExists) {
            // Create new user
            const insertUserStmt = db.prepare(`
              INSERT INTO users (full_name, email, role_id)
              VALUES (?, ?, ?)
            `);
            insertUserStmt.run(fullName, email, 2);

            // Fetch the newly created user
            userExists = findUserStmt.get(email);
          }

          console.dir(
            { accessToken, refreshToken, profile, userExists },
            { colors: true, depth: null },
          );
          return cb(null, userExists);
        } catch (error) {
          return cb(error);
        }
      },
    ),
  );
}
