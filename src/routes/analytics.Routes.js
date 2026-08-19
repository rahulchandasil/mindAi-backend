const express = require("express");

const analyticsRouter = express.Router();

const { getAnalytics } = require("../controllers/analytics.Controller");

const { protect } = require("../middleWares/authMiddleware");

analyticsRouter.get("/", protect, getAnalytics);

module.exports = analyticsRouter;