const jwt = require("jsonwebtoken");

const env = require("../config/env");
const AppError = require("../utils/AppError");

function authenticate(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      throw new AppError(
        "Authentication required",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const token = authorization.substring(7);

    if (!token) {
      throw new AppError(
        "Authentication required",
        401,
        "AUTHENTICATION_REQUIRED"
      );
    }

    const decoded = jwt.verify(token, env.jwtAccessSecret);

    // Organization context comes only from the verified JWT.
    req.auth = {
      userId: decoded.userId,
      orgId: decoded.orgId,
      role: decoded.role,
    };

    // Convenient alias for authenticated user information.
    req.user = {
      id: decoded.userId,
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(
        new AppError(
          "Invalid or expired access token",
          401,
          "INVALID_ACCESS_TOKEN"
        )
      );
    }

    next(error);
  }
}

module.exports = authenticate;