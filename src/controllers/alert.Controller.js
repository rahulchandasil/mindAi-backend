const asyncHandler = require("express-async-handler");

const Alert = require("../models/alert.model");
const User = require("../models/user.model");
const Notification = require("../models/notification.model");

// Get alerts (admins see all; therapists only see alerts assigned to them)
const getAlerts = asyncHandler(async (req, res) => {
  const filter = {};
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.user.role === "therapist") {
    filter.assignedTherapist = req.user._id;
  }

  const [alerts, total] = await Promise.all([
    Alert.find(filter)
      .populate("user", "name email avatar")
      .populate("conversation", "title riskLevel maxRiskLevel moodScore summary crisisFlag updatedAt")
      .populate("assignedTherapist", "name email avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Alert.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: alerts,
    meta: {
      page,
      limit,
      total,
      hasMore: skip + alerts.length < total,
    },
  });
});

// Update Alert Status
const updateAlertStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const alert = await Alert.findById(req.params.id);

  if (!alert) {
    res.status(404);
    throw new Error("Alert not found");
  }

  // Therapists can only update alerts assigned to them
  if (
    req.user.role === "therapist" &&
    (!alert.assignedTherapist ||
      alert.assignedTherapist.toString() !== req.user._id.toString())
  ) {
    res.status(403);
    throw new Error("Not authorized to update this alert");
  }

  alert.status = status;
  await alert.save();

  const notifications = [];

  if (status === "reviewed") {
    notifications.push({
      receiver: alert.user,
      sender: req.user._id,
      title: "Case Reviewed",
      message:
        "Your conversation has been reviewed by our mental health team.",
      type: "review",
      isRead: false,
    });

    if (alert.assignedTherapist) {
      notifications.push({
        receiver: alert.assignedTherapist,
        sender: req.user._id,
        title: "Case Reviewed",
        message: "A case assigned to you has been reviewed.",
        type: "review",
        isRead: false,
      });
    }
  }

  if (status === "resolved") {
    notifications.push({
      receiver: alert.user,
      sender: req.user._id,
      title: "Case Resolved",
      message:
        "Your case has been resolved. Thank you for using our platform.",
      type: "resolved",
      isRead: false,
    });

    if (alert.assignedTherapist) {
      notifications.push({
        receiver: alert.assignedTherapist,
        sender: req.user._id,
        title: "Case Closed",
        message: "The assigned case has been resolved.",
        type: "resolved",
        isRead: false,
      });
    }
  }

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }

  res.json({
    success: true,
    message: "Alert updated successfully",
    alert,
  });
});

// Assign Therapist (Admin only)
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

  alert.assignedTherapist = therapist._id;
  await alert.save();

  await Notification.insertMany([
    {
      receiver: therapist._id,
      sender: req.user._id,
      title: "New Case Assigned",
      message: `${req.user.name} assigned a new high-risk case to you.`,
      type: "assignment",
      isRead: false,
    },
    {
      receiver: alert.user,
      sender: req.user._id,
      title: "Therapist Assigned",
      message: `${therapist.name} has been assigned to support your case.`,
      type: "assignment",
      isRead: false,
    },
  ]);

  const updatedAlert = await Alert.findById(alert._id)
    .populate("user", "name email avatar")
    .populate("assignedTherapist", "name email avatar");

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
