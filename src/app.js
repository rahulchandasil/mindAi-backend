const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");

const config = require("./config/config");
const passport = require("./config/passport");
const authRouter = require("./routes/Auth.Routes.js");
const conversationRouter = require("./routes/conversation.Routes.js");
const messageRouter = require("./routes/message.Routes.js");
const chatRouter = require("./routes/chat.Routes.js");
const alertRouter = require("./routes/alert.Routes.js");
const therapistNoteRoutes = require("./routes/therapistNote.Routes.js");
const notificationRoutes = require("./routes/notification.Routes.js");
const adminRouter = require("./routes/admin.Routes");
const analyticsRouter = require("./routes/analytics.Routes");
const { apiLimiter } = require("./middleWares/rateLimitMiddleware");
const { notFound, errorHandler } = require("./middleWares/errorMiddleware");

const app = express();

// Trust reverse proxy (Render, Vercel, Nginx) for accurate client IP in rate limiting
app.set("trust proxy", 1);

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server / curl / health checks with no Origin header
      if (!origin) return callback(null, true);
      if (config.CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

if (!config.isProduction) {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

app.use(passport.initialize());

app.use("/api", apiLimiter);

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MindAI Backend API is running",
    health: "/health",
    ready: "/ready",
  });
});

// Liveness probe
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
  });
});

// Readiness probe (checks database connectivity)
app.get("/ready", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    success: isDbConnected,
    status: isDbConnected ? "ready" : "not_ready",
    database: isDbConnected ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/conversations", conversationRouter);
app.use("/api/messages", messageRouter);
app.use("/api/chat", chatRouter);
app.use("/api/alerts", alertRouter);
app.use("/api/admin", adminRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/therapist-notes", therapistNoteRoutes);
app.use("/api/notifications", notificationRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
