import Message from "../models/Message.js";

export const getUnreadMessagesCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiverId: req.user._id,
      isRead: false,
    });

    res.json({
      count,
    });
  } catch (error) {
    console.error("Ошибка получения количества непрочитанных сообщений:", error);

    res.status(500).json({
      message: "Не удалось получить количество непрочитанных сообщений",
    });
  }
};