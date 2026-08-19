const asyncHandler = require("express-async-handler");

const Alert = require("../models/alert.model");
const User = require("../models/user.model");
const Notification = require("../models/notification.model");

// =========================
// Get All Alerts
// =========================
const getAlerts = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const alerts = await Alert.find(filter)
    .populate("user", "name email")
    .populate("conversation")
    .populate("assignedTherapist", "name email")
    .sort({ createdAt: -1 });

  res.json(alerts);
});

// =========================
// Update Alert Status
// =========================
const updateAlertStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const alert = await Alert.findById(req.params.id);

  if (!alert) {
    res.status(404);
    throw new Error("Alert not found");
  }

  alert.status = status;

  await alert.save();

  // -------------------------
  // Reviewed Notification
  // -------------------------
  if (status === "reviewed") {
    // Notify User
    await Notification.create({
      receiver: alert.user,
      sender: req.user._id,
      title: "Case Reviewed",
      message:
        "Your conversation has been reviewed by our mental health team.",
      type: "system",
      isRead: false,
    });

    // Notify Therapist
    if (alert.assignedTherapist) {
      await Notification.create({
        receiver: alert.assignedTherapist,
        sender: req.user._id,
        title: "Case Reviewed",
        message: "A case assigned to you has been reviewed.",
        type: "system",
        isRead: false,
      });
    }
  }

  // -------------------------
  // Resolved Notification
  // -------------------------
  if (status === "resolved") {
    // Notify User
    await Notification.create({
      receiver: alert.user,
      sender: req.user._id,
      title: "Case Resolved",
      message:
        "Your case has been resolved. Thank you for using our platform.",
      type: "system",
      isRead: false,
    });

    // Notify Therapist
    if (alert.assignedTherapist) {
      await Notification.create({
        receiver: alert.assignedTherapist,
        sender: req.user._id,
        title: "Case Closed",
        message: "The assigned case has been resolved.",
        type: "system",
        isRead: false,
      });
    }
  }

  res.json({
    success: true,
    message: "Alert updated successfully",
    alert,
  });
});

// =========================
// Assign Therapist
// =========================
const assignTherapist = asyncHandler(async (req, res) => {
  const { therapistId } = req.body;

  const alert = await Alert.findById(req.params.id);

  if (!alert) {
    res.status(404);
    throw new Error("Alert not found");
  }

  const therapist = await User.findOne({
    _id: therapistId,
    role: "therapist",
  });

  if (!therapist) {
    res.status(404);
    throw new Error("Therapist not found");
  }

  // Assign Therapist
  alert.assignedTherapist = therapist._id;

  await alert.save();

  // -------------------------
  // Notify Therapist
  // -------------------------
  await Notification.create({
    receiver: therapist._id,
    sender: req.user._id,
    title: "New Case Assigned",
    message: `${req.user.name} assigned a new high-risk case to you.`,
    type: "assignment",
    isRead: false,
  });

  // -------------------------
  // Notify User
  // -------------------------
  await Notification.create({
    receiver: alert.user,
    sender: req.user._id,
    title: "Therapist Assigned",
    message: `${therapist.name} has been assigned to support your case.`,
    type: "assignment",
    isRead: false,
  });

  const updatedAlert = await Alert.findById(alert._id)
    .populate("user", "name email")
    .populate("assignedTherapist", "name email");

  res.json({
    success: true,
    message: "Therapist assigned successfully",
    alert: updatedAlert,
  });
});

module.exports = {
  getAlerts,
  updateAlertStatus,
  assignTherapist,
};