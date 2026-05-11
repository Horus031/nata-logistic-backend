import { statusCodes } from "./status-code.helper.js";

export class BadRequestException extends Error {
  constructor(message) {
    super(message);
    this.code = statusCodes.BAD_REQUEST;
  }
}

export class UnauthorizedException extends Error {
  constructor(message) {
    super(message);
    this.code = statusCodes.UNAUTHORIZED;
  }
}

export class ForbiddenException extends Error {
  constructor(message) {
    super(message);
    this.code = statusCodes.FORBIDDEN;
  }
}
