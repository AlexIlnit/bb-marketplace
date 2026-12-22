import jwt from "jsonwebtoken";
import User from "../models/User.js";

const PRIVATE_USER_FIELDS = [
  "-password",
  "-loginCodeHash",
  "-loginCodeExpires",
  "-loginCodeAttempts",
  "-loginCodeSentAt",
  "-emailVerifyToken",
  "-emailVerifyExpires",
  "-passwordResetTokenHash",
  "-passwordResetExpires",
].join(" ");

const unauthorized = (res, message, code) => {
  return res.status(401).json({
    message,
    ...(code ? { code } : {}),
  });
};

// =====================================================
// REQUIRED AUTHORIZATION
// =====================================================

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return unauthorized(
        res,
        "Требуется авторизация"
      );
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return unauthorized(
        res,
        "Требуется токен авторизации"
      );
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (!decoded?.id) {
      return unauthorized(
        res,
        "Недействительный токен"
      );
    }

    const user = await User.findById(decoded.id).select(
      PRIVATE_USER_FIELDS
    );

    if (!user) {
      return unauthorized(
        res,
        "Пользователь не найден"
      );
    }

    // Поддерживаем старые JWT, выданные до появления tokenVersion.
    const tokenVersion = decoded.tokenVersion ?? 0;
    const currentVersion = user.tokenVersion ?? 0;

    if (tokenVersion !== currentVersion) {
  return unauthorized(
    res,
    "Сессия завершена. Войдите заново.",
    "TOKEN_REVOKED"
  );
}

// Проверяем блокировку пользователя.
if (user.isBlocked === true) {
  return res.status(403).json({
    message: "Аккаунт заблокирован",
    code: "USER_BLOCKED",
  });
}

req.user = user;

return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return unauthorized(
        res,
        "Срок действия токена истёк",
        "TOKEN_EXPIRED"
      );
    }

    if (
      err.name === "JsonWebTokenError" ||
      err.name === "NotBeforeError"
    ) {
      return unauthorized(
        res,
        "Недействительный токен"
      );
    }

    console.error("AUTH MIDDLEWARE ERROR:", err);

    return res.status(500).json({
      message: "Ошибка проверки авторизации",
    });
  }
};

// =====================================================
// OPTIONAL AUTHORIZATION
// =====================================================

export const optionalAuthMiddleware = async (
  req,
  res,
  next
) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7).trim();

      if (token) {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );

        if (decoded?.id) {
          const user = await User.findById(
            decoded.id
          ).select(PRIVATE_USER_FIELDS);

          if (
            user &&
            (decoded.tokenVersion ?? 0) ===
              (user.tokenVersion ?? 0)
          ) {
            req.user = user;
          }
        }
      }
    }
  } catch {
    // Публичный маршрут продолжает работу как гостевой,
    // если токен отсутствует, истёк или недействителен.
  }

  return next();
};

// =====================================================
// ACTIVE USER ONLY
// =====================================================

export const activeUserOnly = (req, res, next) => {
  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт заблокирован",
      code: "USER_BLOCKED",
    });
  }

  return next();
};

// =====================================================
// SUPPORT ONLY
// =====================================================

export const supportOnly = (req, res, next) => {
  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт оператора заблокирован",
      code: "USER_BLOCKED",
    });
  }

  if (req.user?.isSupport !== true) {
    return res.status(403).json({
      message: "Доступ только для операторов поддержки",
    });
  }

  return next();
};

// =====================================================
// MODERATOR OR ADMIN
// =====================================================

export const moderatorOrAdmin = (req, res, next) => {
  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт заблокирован",
      code: "USER_BLOCKED",
    });
  }

  if (
    req.user?.role !== "admin" &&
    req.user?.role !== "moderator"
  ) {
    return res.status(403).json({
      message: "Недостаточно прав",
    });
  }

  return next();
};