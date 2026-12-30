const express = require("express");
const alertRouter = express.Router();

const {
  getAlerts,
  updateAlertStatus,
  assignTherapist,
} = require("../controllers/alert.Controller.js");
const { protect } = require("../middleWares/authMiddleware.js");
const { authorize } = require("../middleWares/roleMiddleware.js");
const validate = require("../middleWares/validateMiddleware");
const { idParamSchema } = require("../validators/common.validator");
const {
  alertQuerySchema,
  updateAlertStatusBodySchema,
  assignTherapistBodySchema,
} = require("../validators/api.validator");

alertRouter.get(
  "/",
  protect,
  authorize("admin", "therapist"),
  validate({ query: alertQuerySchema }),
  getAlerts
);

alertRouter.put(
  "/:id",
  protect,
  authorize("admin", "therapist"),
  validate({ params: idParamSchema, body: updateAlertStatusBodySchema }),
  updateAlertStatus
);

alertRouter.put(
  "/:id/assign",
  protect,
  authorize("admin"),
  validate({ params: idParamSchema, body: assignTherapistBodySchema }),
  assignTherapist
);

module.exports = alertRouter;
