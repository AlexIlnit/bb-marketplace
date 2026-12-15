
import Notification from "../models/Notification.js";

const MAX_NOTIFICATIONS = 20;

// =====================================================
// ОЧИСТКА СТАРЫХ УВЕДОМЛЕНИЙ ПОЛЬЗОВАТЕЛЯ
// =====================================================

const cleanupNotifications = async (userId) => {
  try {
    const filter = { user: userId };

    const total = await Notification.countDocuments(filter);

    if (total <= MAX_NOTIFICATIONS) {
      return;
    }

    const excess = total - MAX_NOTIFICATIONS;

    // Сначала удаляем прочитанные,
    // затем самые старые непрочитанные.
    const notificationsToDelete = await Notification.find(filter)
      .sort({
        isRead: -1,
        createdAt: 1,
        _id: 1,
      })
      .limit(excess)
      .select("_id")
      .lean();

    if (notificationsToDelete.length === 0) {
      return;
    }

    const ids = notificationsToDelete.map(
      (notification) => notification._id
    );

    const result = await Notification.deleteMany({
      user: userId,
      _id: { $in: ids },
    });

    console.log("NOTIFICATIONS CLEANED:", {
      user: String(userId),
      deleted: result.deletedCount,
    });
  } catch (err) {
    console.error("NOTIFICATION CLEANUP ERROR:", {
      user: String(userId),
      error: err.message,
    });

    throw err;
  }
};

// =====================================================
// СОЗДАНИЕ УВЕДОМЛЕНИЯ
// =====================================================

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

    // Автоматически очищаем старые уведомления.
    await cleanupNotifications(userId);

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
