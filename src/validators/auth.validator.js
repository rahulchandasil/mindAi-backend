const { z } = require("zod");

const registerSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters"),

  email: z
    .string()
    .email("Invalid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
});
const loginSchema = z.object({
   email: z
   .string()
   .trim()
    .toLowerCase()
    .email("Invalid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
});
const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Invalid email"),
});
const resetPasswordSchema = z.object({
    password: z
        .string()
        .trim()
        .min(8, "Password must be at least 8 characters"),

    confirmPassword: z
        .string()
        .trim(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});
module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};