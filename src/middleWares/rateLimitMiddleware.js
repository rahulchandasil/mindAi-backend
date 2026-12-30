const rateLimit = require("express-rate-limit");

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

const apiLimiter = createLimiter(
  15 * 60 * 1000,
  300,
  "Too many requests. Please try again later."
);

const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  "Too many authentication attempts. Please try again later."
);

const chatLimiter = createLimiter(
  15 * 60 * 1000,
  40,
  "Too many chat messages sent. Please slow down and try again shortly."
);

module.exports = {
  apiLimiter,
  authLimiter,
  chatLimiter,
};
