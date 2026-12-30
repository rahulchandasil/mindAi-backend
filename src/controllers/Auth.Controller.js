const bcrypt = require("bcryptjs");
const config = require("../config/config.js");
const User = require("../models/user.model.js");
const asyncHandler = require("express-async-handler");
const generateToken = require("../utils/generateToken.js");
const authService = require("../services/auth.Service.js");

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const userExist = await User.findOne({ email: normalizedEmail });

  if (userExist) {
    res.status(409);
    throw new Error("User already exists");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  });

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.password) {
    res.status(401);
    throw new Error(
      "This account was created with Google Sign-In. Please continue with Google."
    );
  }

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    success: true,
    message: "Login successful",
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

const getUserProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

const getTherapists = asyncHandler(async (req, res) => {
  const therapists = await User.find(
    { role: "therapist" },
    "name email avatar"
  ).sort({ name: 1 });

  res.json({
    success: true,
    data: therapists,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  res.status(200).json(result);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const result = await authService.resetPassword(token, password);
  res.status(200).json(result);
});

const googleLogin = asyncHandler(async (req, res) => {
  if (!req.user) {
    return res.redirect(`${config.CLIENT_URL}/login?error=google_auth_failed`);
  }

  const token = generateToken(req.user._id);

  // Set HttpOnly cookie for safer browser flows while preserving query redirect
  // compatibility until the frontend migrates off URL token handling.
  res.cookie("mindai_token", token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.redirect(`${config.CLIENT_URL}/auth/google/success?token=${encodeURIComponent(token)}`);
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie("mindai_token", {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? "none" : "lax",
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

module.exports = {
  register,
  login,
  getUserProfile,
  getTherapists,
  forgotPassword,
  resetPassword,
  googleLogin,
  logout,
};
