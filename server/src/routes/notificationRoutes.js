
import express from "express";
import mongoose from "mongoose";

import Notification from "../models/Notification.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Все маршруты требуют авторизации.
router.use(authMiddleware);

// =====================================================
// ПОЛУЧИТЬ УВЕДОМЛЕНИЯ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
// =====================================================

router.get("/", async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json(notifications);
  } catch (err) {
    console.error("Ошибка получения уведомлений:", err);

    res.status(500).json({
      message: "Не удалось загрузить уведомления",
    });
  }
});

// =====================================================
// ПОМЕТИТЬ ОДНО УВЕДОМЛЕНИЕ ПРОЧИТАННЫМ
// =====================================================

router.patch("/:id/read", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Некорректный ID уведомления",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
      },
      {
        $set: { isRead: true },
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Уведомление не найдено",
      });
    }

    // Оставляем максимум 3 последних прочитанных уведомления.
    const readNotifications = await Notification.find({
      user: req.user._id,
      isRead: true,
    })
      .sort({ createdAt: -1 })
      .select("_id")
      .lean();

    if (readNotifications.length > 3) {
      const toDelete = readNotifications
        .slice(3)
        .map((item) => item._id);

      await Notification.deleteMany({
        user: req.user._id,
        _id: { $in: toDelete },
      });
    }

    res.json({
      success: true,
      notification,
    });
  } catch (err) {
    console.error("Ошибка отметки уведомления:", err);

    res.status(500).json({
      message: "Не удалось отметить уведомление",
    });
  }
});

// =====================================================
// ПОМЕТИТЬ ВСЕ УВЕДОМЛЕНИЯ ПРОЧИТАННЫМИ
// =====================================================

router.patch("/read-all", async (req, res) => {
  try {
    await Notification.updateMany(
      {
        user: req.user._id,
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    // После отметки оставляем только 3 последних прочитанных.
    const readNotifications = await Notification.find({
      user: req.user._id,
      isRead: true,
    })
      .sort({ createdAt: -1 })
      .select("_id")
      .lean();

    if (readNotifications.length > 3) {
      const toDelete = readNotifications
        .slice(3)
        .map((item) => item._id);

      await Notification.deleteMany({
        user: req.user._id,
        _id: { $in: toDelete },
      });
    }

    res.json({
      success: true,
      message: "Все уведомления отмечены прочитанными",
    });
  } catch (err) {
    console.error("Ошибка отметки всех уведомлений:", err);

    res.status(500).json({
      message: "Не удалось отметить уведомления",
    });
  }
});

// =====================================================
// УДАЛИТЬ ОДНО УВЕДОМЛЕНИЕ ИЗ БАЗЫ
// =====================================================

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Некорректный ID уведомления",
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Уведомление не найдено",
      });
    }

    res.json({
      success: true,
      message: "Уведомление удалено",
      id,
    });
  } catch (err) {
    console.error("Ошибка удаления уведомления:", err);

    res.status(500).json({
      message: "Не удалось удалить уведомление",
    });
  }
});

// =====================================================
// УДАЛИТЬ ВСЕ УВЕДОМЛЕНИЯ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
// =====================================================

router.delete("/", async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      user: req.user._id,
    });

    res.json({
      success: true,
      deletedCount: result.deletedCount,
      message: "Все уведомления удалены",
    });
  } catch (err) {
    console.error("Ошибка удаления всех уведомлений:", err);

    res.status(500).json({
      message: "Не удалось удалить уведомления",
    });
  }
});

export default router;
