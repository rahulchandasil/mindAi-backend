require("dotenv").config();

const isProduction = process.env.NODE_ENV === "production";

const parseAllowedOrigins = () => {
  const defaults = [
    process.env.CLIENT_URL,
    ...(isProduction ? [] : ["http://localhost:5173", "http://localhost:3000"]),
  ].filter(Boolean);

  if (!process.env.CORS_ORIGINS) {
    return [...new Set(defaults)];
  }

  return [
    ...new Set([
      ...process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean),
      ...defaults,
    ]),
  ];
};

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  isProduction,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_TOKEN: process.env.JWT_TOKEN,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  port: Number(process.env.PORT) || 5000,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  OPENROUTER_MODEL:
    process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct",
  OPENROUTER_FALLBACK_MODEL:
    process.env.OPENROUTER_FALLBACK_MODEL || "meta-llama/llama-3.2-3b-instruct",
  CHAT_HISTORY_LIMIT: Number(process.env.CHAT_HISTORY_LIMIT) || 16,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  CORS_ORIGINS: parseAllowedOrigins(),
  EMAIL_FROM: process.env.EMAIL_FROM,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL:
    process.env.GOOGLE_CALLBACK_URL ||
    "http://localhost:5200/api/auth/google/callback",
};

const requiredVars = ["MONGODB_URI", "JWT_TOKEN"];
const missing = requiredVars.filter((key) => !config[key]);

if (missing.length > 0) {
  const message = `Missing required environment variables: ${missing.join(", ")}`;
  if (isProduction) {
    console.error(message);
    process.exit(1);
  } else {
    console.warn(`[config] Warning: ${message}`);
  }
}

module.exports = config;
