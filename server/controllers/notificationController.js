const Notification = require("../models/Notification");

// GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ user: req.user._id }).sort("-createdAt").limit(30),
      Notification.countDocuments({ user: req.user._id, isRead: false }),
    ]);
    return res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// PUT /api/notifications/:id/read  (owner only)
const markRead = async (req, res) => {
  try {
    const n = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!n) return res.status(404).json({ message: "Notification not found" });
    return res.status(200).json({ notification: n });
  } catch (error) {
    return res.status(400).json({ message: "Invalid notification id" });
  }
};

// PUT /api/notifications/read-all
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    return res.status(200).json({ message: "All marked as read" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

module.exports = { getNotifications, markRead, markAllRead };
