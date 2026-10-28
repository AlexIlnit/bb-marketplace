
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

    if (user.isBlocked === true) {
      return res.status(403).json({
        message: "Аккаунт заблокирован",
        code: "USER_BLOCKED",
      });
    }

    req.user = user;
    next();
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

// Доступ только для операторов поддержки
export const supportOnly = (req, res, next) => {
  if (req.user?.isSupport !== true) {
    return res.status(403).json({
      message: "Доступ только для операторов поддержки",
    });
  }

  if (req.user?.isBlocked === true) {
    return res.status(403).json({
      message: "Аккаунт оператора заблокирован",
    });
  }

  next();
};
