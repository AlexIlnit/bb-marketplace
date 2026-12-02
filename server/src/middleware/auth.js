
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No token",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Заблокированным пользователям разрешаем авторизацию.
    // Запрет на действия проверяется отдельным middleware.
    req.user = user;

    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Срок действия токена истёк",
        code: "TOKEN_EXPIRED",
      });
    }

    return res.status(401).json({
      message: "Invalid token",
    });
  }
};

// Необязательная авторизация.
// Если токена нет или он недействителен — публичный запрос всё равно выполняется.
export const optionalAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select("-password");

      if (user) {
        req.user = user;
      }
    }
  } catch {
    // Публичный просмотр не блокируем из-за отсутствующего
    // или недействительного токена.
  }

  next();
};

// Запрет действий для заблокированных пользователей
export const activeUserOnly = (req, res, next) => {
  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт заблокирован",
      code: "USER_BLOCKED",
    });
  }

  next();
};

// Доступ только для операторов поддержки
export const supportOnly = (req, res, next) => {
  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт оператора заблокирован",
    });
  }

  if (req.user?.isSupport !== true) {
    return res.status(403).json({
      message: "Доступ только для операторов поддержки",
    });
  }

  next();
};

// Доступ для администратора и модератора
export const moderatorOrAdmin = (req, res, next) => {
  if (
    req.user?.role !== "admin" &&
    req.user?.role !== "moderator"
  ) {
    return res.status(403).json({
      message: "Недостаточно прав",
    });
  }

  next();
};
