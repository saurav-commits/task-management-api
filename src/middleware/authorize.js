const AppError = require("../utils/AppError");

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.auth) {
      return next(
        new AppError(
          "Authentication required",
          401,
          "AUTHENTICATION_REQUIRED"
        )
      );
    }

    if (!allowedRoles.includes(req.auth.role)) {
      return next(
        new AppError(
          "Forbidden",
          403,
          "FORBIDDEN"
        )
      );
    }

    next();
  };
}

module.exports = authorize;