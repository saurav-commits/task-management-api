const rateLimit = require("express-rate-limit");

const authRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 10, // Maximum 10 requests per IP
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    return res.status(429).json({
      error: "Too many authentication requests. Please try again later.",
      code: "AUTH_RATE_LIMIT_EXCEEDED",
      details: {},
    });
  },
});

module.exports = authRateLimiter;