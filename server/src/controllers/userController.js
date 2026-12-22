import Listing from "../models/Listing.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      user: req.user._id
    }).sort({
      createdAt: -1
    });

    res.json(listings);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ОБНОВЛЕНИЕ ПРОФИЛЯ (имя + телефон + пароль)
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      name,
      phone,
      oldPassword,
      newPassword,
    } = req.body;

    const user = await User.findById(userId).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    // Смена пароля
    if (newPassword !== undefined && newPassword !== "") {
      if (
        typeof oldPassword !== "string" ||
        typeof newPassword !== "string" ||
        newPassword.length < 8 ||
        newPassword.length > 128
      ) {
        return res.status(400).json({
          message: "Новый пароль должен содержать от 8 до 128 символов",
        });
      }

      const isMatch = await bcrypt.compare(
        oldPassword,
        user.password
      );

      if (!isMatch) {
        return res.status(400).json({
          message: "Старый пароль неверный",
        });
      }

      user.password = await bcrypt.hash(newPassword, 10);

      // Отзываем все ранее выданные JWT
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }

    // Обновление имени
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
        return res.status(400).json({
          message: "Некорректное имя",
        });
      }

      user.name = name.trim();
    }

    // Обновление телефона
    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.length > 30) {
        return res.status(400).json({
          message: "Некорректный номер телефона",
        });
      }

      user.phone = phone.trim();
    }

    await user.save();

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      phone: user.phone,
    });

  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);

    return res.status(500).json({
      message: "Не удалось обновить профиль",
    });
  }
};