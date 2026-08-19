const express = require("express");

const authRouter = express.Router();

const authController = require("../controllers/Auth.Controller.js");

const { protect } = require("../middleWares/authMiddleware.js");
const passport = require("passport");
const config = require("../config/config.js")

const { authorize } = require("../middleWares/roleMiddleware.js");

const validate = require("../middleWares/validateMiddleware");

const { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require("../validators/auth.validator");

authRouter.post("/register", validate(registerSchema), authController.register);

authRouter.post("/login", validate(loginSchema), authController.login);

authRouter.get("/profile", protect, authController.getUserProfile);

authRouter.get(
  "/therapists",
  protect,
  authorize("admin"),
  authController.getTherapists,
);
authRouter.post("/forgot-password",validate(forgotPasswordSchema),authController.forgotPassword)
authRouter.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  authController.resetPassword
);
authRouter.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);
authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${config.CLIENT_URL}/login?error=google_auth_failed`,
  }),
  authController.googleLogin
);

module.exports = authRouter;
