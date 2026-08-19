const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();
const authRouter =  require("./routes/Auth.Routes.js");
const conversationRouter = require("./routes/conversation.Routes.js");
const messageRouter = require("./routes/message.Routes.js");
const chatRouter = require("./routes/chat.Routes.js");
const alertRouter = require("./routes/alert.Routes.js");
const therapistNoteRoutes = require("./routes/therapistNote.Routes.js");
const notificationRoutes = require("./routes/notification.Routes.js");
const adminRouter = require("./routes/admin.Routes");
const analyticsRouter = require("./routes/analytics.Routes");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const passport = require("./config/passport");
const {
  notFound,
  errorHandler,
} = require("./middleWares/errorMiddleware");

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));
app.use(
  session({
    secret: process.env.JWT_TOKEN || "fallback_secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
    }),
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5000,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  })
);
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
  });
});
app.use("/api/auth", authRouter);
app.use("/api/conversations",conversationRouter);
app.use("/api/messages",messageRouter);
app.use("/api/chat",chatRouter);
app.use("/api/alerts",alertRouter);
app.use("/api/admin",adminRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/therapist-notes", therapistNoteRoutes);
app.use("/api/notifications",notificationRoutes);
app.use(notFound);

app.use(errorHandler);
module.exports = app;
