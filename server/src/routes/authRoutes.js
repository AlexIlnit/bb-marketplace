
import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";

import {
  register,
  login,
  verifyEmail,
  verifyLoginCode,
  resendLoginCode,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Безопасное получение текущего пользователя.
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select(
        [
          "_id",
          "name",
          "email",
          "phone",
          "avatar",
          "role",
          "isSupport",
          "isBlocked",
          "emailVerified",
          "acceptedTerms",
          "acceptedTermsVersion",
          "acceptedTermsDate",
          "points",
          "rating",
        ].join(" ")
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    return res.json(user);
  } catch (error) {
    console.error("GET /auth/me ERROR:", error);

    return res.status(500).json({
      message: "Ошибка получения профиля",
    });
  }
});

// Регистрация и авторизация.
router.post("/register", register);
router.get("/verify/:token", verifyEmail);
router.post("/login", login);
router.post("/verify-login-code", verifyLoginCode);
router.post("/resend-login-code", resendLoginCode);

// Восстановление пароля.
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// Обновление профиля.
router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const {
      name,
      phone,
      oldPassword,
      newPassword,
    } = req.body;

    const user = await User.findById(req.user._id)
  .select("+password");

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (newPassword !== undefined && newPassword !== "") {
      if (!oldPassword) {
        return res.status(400).json({
          message: "Введите старый пароль",
        });
      }

      if (
        typeof newPassword !== "string" ||
        newPassword.length < 8 ||
        newPassword.length > 128
      ) {
        return res.status(400).json({
          message: "Пароль должен содержать от 8 до 128 символов",
        });
      }

      const isMatch = await bcrypt.compare(
        oldPassword,
        user.password
      );

      if (!isMatch) {
        return res.status(400).json({
          message: "Старый пароль указан неверно",
        });
      }

      user.password = await bcrypt.hash(
  newPassword,
  10
);

// Отзываем все ранее выданные JWT.
user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Введите корректное имя",
        });
      }

      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== "string") {
        return res.status(400).json({
          message: "Некорректный номер телефона",
        });
      }

      user.phone = phone.trim();
    }

    await user.save();

    return res.json({
      message: "Профиль обновлён",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        isSupport: user.isSupport,
        isBlocked: user.isBlocked,
        acceptedTerms: user.acceptedTerms,
        acceptedTermsVersion: user.acceptedTermsVersion,
        acceptedTermsDate: user.acceptedTermsDate,
        points: user.points,
      },
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);

    return res.status(500).json({
      message: "Не удалось обновить профиль",
    });
  }
});

export default router;
