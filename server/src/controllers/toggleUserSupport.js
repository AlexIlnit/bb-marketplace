import User from "../models/User.js";

export const toggleUserSupport = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({
        message: "Нельзя изменить собственный статус",
      });
    }

    // Назначаем или снимаем статус оператора
    if (user.isSupport === true) {
      user.isSupport = false;
      user.role = "user";
    } else {
      user.isSupport = true;
      user.role = "user";
    }

    await user.save();

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isSupport: user.isSupport,
      isBlocked: user.isBlocked,
    });
  } catch (error) {
    console.error("TOGGLE USER SUPPORT ERROR:", error);

    return res.status(500).json({
      message: "Не удалось изменить статус оператора",
    });
  }
};