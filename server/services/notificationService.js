const Notification = require("../models/Notification");

const createNotification = async ({
  user,
  title,
  message,
  type = "booking",
  relatedBooking,
}) => {
  try {
    await Notification.create({ user, title, message, type, relatedBooking });
  } catch (error) {
    console.error("Notification failed:", error.message);
  }
};

module.exports = { createNotification };
