import Notification from "../models/Notification.js";

export const createNotification = async (
  userId,
  message,
  type = "info",
  link = null
) => {
  try {
    const notification = await Notification.create({
      user: userId,
      message,
      type,
      link,
    });

    console.log("NOTIFICATION CREATED:", {
      id: notification._id,
      user: String(userId),
      message,
      type,
    });

    return notification;
  } catch (err) {
    console.error("NOTIFICATION CREATE ERROR:", {
      userId: String(userId),
      message,
      error: err.message,
    });

    throw err;
  }
};