const express = require("express");
const alertRouter = express.Router();

const {
  getAlerts,
  updateAlertStatus,
  assignTherapist,
} = require("../controllers/alert.Controller.js");

const {
  protect,
} = require("../middleWares/authMiddleware.js");
const {
  authorize,
} = require("../middleWares/roleMiddleware.js");

alertRouter.get(
  "/",
  protect,
  authorize("admin", "therapist"),
  getAlerts
);
alertRouter.put(
  "/:id",
  protect,
  authorize("admin", "therapist"),
  updateAlertStatus
);
alertRouter.put(
  "/:id/assign",
  protect,
  authorize("admin"),
  assignTherapist
);

module.exports = alertRouter;