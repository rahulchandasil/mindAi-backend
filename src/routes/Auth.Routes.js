const express = require("express");
const passport = require("passport");

const authRouter = express.Router();
const authController = require("../controllers/Auth.Controller.js");
const config = require("../config/config.js");
const { protect } = require("../middleWares/authMiddleware.js");
const { authorize } = require("../middleWares/roleMiddleware.js");
const validate = require("../middleWares/validateMiddleware");
const { authLimiter } = require("../middleWares/rateLimitMiddleware");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("../validators/auth.validator");

authRouter.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  authController.register
);

authRouter.post(
  "/login",
  authLimiter,
  validate(loginSchema),
  authController.login
);

authRouter.post("/logout", authController.logout);

authRouter.get("/profile", protect, authController.getUserProfile);

authRouter.get(
  "/therapists",
  protect,
  authorize("admin"),
  authController.getTherapists
);

authRouter.post(
  "/forgot-password",
  authLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

authRouter.post(
  "/reset-password/:token",
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

const { isGoogleOAuthConfigured } = require("../config/passport");

const ensureGoogleConfigured = (req, res, next) => {
  if (!isGoogleOAuthConfigured) {
    return res.status(503).json({
      success: false,
      message: "Google OAuth is not configured on this server.",
    });
  }
  next();
};

authRouter.get(
  "/google",
  ensureGoogleConfigured,
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

authRouter.get(
  "/google/callback",
  ensureGoogleConfigured,
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${config.CLIENT_URL}/login?error=google_auth_failed`,
  }),
  authController.googleLogin
);

module.exports = authRouter;
