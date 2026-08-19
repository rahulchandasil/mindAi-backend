const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/user.model");
const config = require("../config/config");

const generateResetToken = require("../utils/generateResetToken");
const sendEmail = require("../utils/sendEmail");
const resetPasswordTemplate = require("../templates/resetPasswordTemplate");

const forgotPassword = async (email) => {
  // Find user
  const user = await User.findOne({ email });

  // Don't reveal whether the email exists
  if (!user) {
    return {
      success: true,
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };
  }

  // Generate secure token
  const {
    resetToken,
    hashedToken,
    expires,
  } = generateResetToken();

  // Save hashed token
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = expires;

  await user.save();



  
  const resetUrl = `${config.CLIENT_URL}/reset-password/${resetToken}`;
  

  // Generate HTML email
  const html = resetPasswordTemplate({
    name: user.name,
    resetUrl,
  });

  try {
    // Send email
    await sendEmail({
      to: user.email,
      subject: "Reset Your MindAI Password",
      html,
    });

    return {
      success: true,
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };
  } catch (error) {
    // Clean up token if email fails
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    throw error;
  }
};
const resetPassword = async (token, password) => {
  // Hash the token received from the URL
  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Find a user with a matching valid token
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new Error("Reset token is invalid or has expired.");
  }

  // Hash the new password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Update password
  user.password = hashedPassword;

  // Remove reset token
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  return {
    success: true,
    message: "Password has been reset successfully.",
  };
};
module.exports = {
    forgotPassword,
    resetPassword,
};