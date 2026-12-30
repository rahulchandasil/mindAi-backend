const express = require("express");
const adminRouter = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
} = require("../controllers/admin.Controller");
const { protect } = require("../middleWares/authMiddleware");
const { authorize } = require("../middleWares/roleMiddleware");
const validate = require("../middleWares/validateMiddleware");
const {
  idParamSchema,
  paginationQuerySchema,
} = require("../validators/common.validator");
const { updateUserRoleBodySchema } = require("../validators/api.validator");

adminRouter.get("/stats", protect, authorize("admin"), getDashboardStats);

adminRouter.get(
  "/users",
  protect,
  authorize("admin"),
  validate({ query: paginationQuerySchema }),
  getAllUsers
);

adminRouter.put(
  "/users/:id/role",
  protect,
  authorize("admin"),
  validate({ params: idParamSchema, body: updateUserRoleBodySchema }),
  updateUserRole
);

module.exports = adminRouter;
