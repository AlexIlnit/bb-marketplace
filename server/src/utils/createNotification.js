import Notification from "../models/Notification.js";

export const createNotification = async (
  userId,
  message,
  type = "info",
  link = null
) => {
  try {
    await Notification.create({
      user: userId,
      message,
      type,
      link,
    });
  } catch (err) {
    console.error("Notification error:", err);
  }
};