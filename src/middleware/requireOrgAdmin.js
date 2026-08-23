const AppError = require("../utils/AppError");

function requireOrgAdmin(req, res, next) {
  if (!req.auth) {
    return next(
      new AppError(
        "Authentication required",
        401,
        "AUTHENTICATION_REQUIRED"
      )
    );
  }

  if (req.auth.role !== "org_admin") {
    return next(
      new AppError(
        "Organization admin access required",
        403,
        "ORG_ADMIN_REQUIRED"
      )
    );
  }

  next();
}

module.exports = requireOrgAdmin;