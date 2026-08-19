const express = require("express");

const adminRouter = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  getTherapists,
} = require("../controllers/admin.Controller");

const {
  protect,
} = require("../middleWares/authMiddleware");

const {
  authorize,
} = require("../middleWares/roleMiddleware");

adminRouter.get(
  "/stats",
  protect,
  authorize("admin"),
  getDashboardStats
);
adminRouter.get(
  "/users",
  protect,
  authorize("admin"),
  getAllUsers
);

adminRouter.put(
  "/users/:id/role",
  protect,
  authorize("admin"),
  updateUserRole
);


module.exports = adminRouter;