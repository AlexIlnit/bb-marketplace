export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Необходима авторизация",
    });
  }

  if (req.user.isBlocked) {
    return res.status(403).json({
      message: "Аккаунт заблокирован",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Доступ только для администратора",
    });
  }

  next();
};