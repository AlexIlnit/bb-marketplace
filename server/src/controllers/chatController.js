import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Deal from "../models/Deal.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";




export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      members: req.user._id,
    })
      .populate("members", "name avatar role")
      .populate("listing", "title images")
      .sort({ updatedAt: -1 });

    const result = await Promise.all(
      conversations.map(async (conversation) => {
        // У админского чата listing === null,
        // поэтому Deal для него не существует.
        const deal = conversation.listing
          ? await Deal.findOne({
              conversation: conversation._id,
            })
          : null;

        const otherUser = conversation.members.find(
          (member) =>
            String(member._id) !==
            String(req.user._id)
        );

        return {
          ...conversation.toObject(),

          otherUser: otherUser || null,

          deal: deal || null,

          // Явно определяем тип чата
          isAdminChat:
            !conversation.listing &&
            (
              otherUser?.role === "admin" ||
              req.user.role === "admin"
            ),
        };
      })
    );

    

    res.json(result);

  } catch (err) {
    console.error(
      "GET CONVERSATIONS ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, text } = req.body;

    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    if (!text?.trim()) {
      return res.status(400).json({
        message: "Сообщение не может быть пустым",
      });
    }

    // =====================================
    // Находим диалог
    // =====================================

    const conversation = await Conversation.findById(
      conversationId
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    // =====================================
    // Проверяем участника
    // =====================================

    const isMember = conversation.members.some(
      (memberId) =>
        String(memberId) === String(req.user._id)
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Нет доступа к этому диалогу",
      });
    }

    // =====================================
    // ПРОВЕРЯЕМ СДЕЛКУ
    // =====================================

    const deal = await Deal.findOne({
      conversation: conversationId,
    });

    if (
      deal &&
      (
        deal.status === "completed" ||
        deal.status === "cancelled"
      )
    ) {
      return res.status(403).json({
        message:
          deal.status === "completed"
            ? "Сделка завершена. Новые сообщения недоступны."
            : "Сделка отменена. Новые сообщения недоступны.",
        code: "CHAT_LOCKED",
        dealStatus: deal.status,
      });
    }

    // =====================================
    // Находим второго участника
    // =====================================

    const receiverId = conversation.members.find(
      (memberId) =>
        String(memberId) !== String(req.user._id)
    );

    if (!receiverId) {
      return res.status(400).json({
        message: "Получатель не найден",
      });
    }

    // =====================================
    // Создаём сообщение
    // =====================================

    const message = await Message.create({
      conversationId,
      text: text.trim(),
      senderId: req.user._id,
      receiverId,
    });

    // =====================================
    // Получаем полноценное сообщение
    // =====================================

    const fullMessage = await Message.findById(
      message._id
    ).populate(
      "senderId",
      "name avatar _id"
    );

    // =====================================
    // Обновляем диалог
    // =====================================

    await Conversation.findByIdAndUpdate(
      conversationId,
      {
        lastMessage: text.trim(),
        lastSender: req.user._id,
        updatedAt: new Date(),
      }
    );

    // =====================================
    // SOCKET
    // =====================================

    const onlineUsers =
      req.app.get("onlineUsers");

    const io =
      req.app.get("io");

    if (onlineUsers && io) {
      const receiverSocketId =
        onlineUsers.get(
          String(receiverId)
        );

      if (receiverSocketId) {
        io.to(receiverSocketId).emit(
          "newMessage",
          fullMessage
        );
      }
    }

    // =====================================
    // Ответ отправителю
    // =====================================

    res.status(201).json(fullMessage);

  } catch (err) {
    console.error(
      "SEND MESSAGE ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};

export const getMessages = async (req, res) => {
  try {
    const conversationId = req.params.id;
    const conversation = await Conversation.findById(
  conversationId
);

if (!conversation) {
  return res.status(404).json({
    message: "Диалог не найден",
  });
}

const isMember = conversation.members.some(
  (memberId) =>
    String(memberId) === String(req.user._id)
);

if (!isMember) {
  return res.status(403).json({
    message: "Нет доступа к этому диалогу",
  });
}

    // 1. обновляем прочитанные сообщения
    const result = await Message.updateMany(
      {
        conversationId,
        receiverId: req.user._id,
        isRead: false,
      },
      { isRead: true }
    );

    // 2. если есть изменения → уведомляем отправителя
    if (result.modifiedCount > 0) {
      // const conversation = await Conversation.findById(conversationId);

      const senderId = conversation.members
        .map(String)
        .find((id) => id !== String(req.user._id));

      const onlineUsers = req.app.get("onlineUsers");
const io = req.app.get("io");

if (onlineUsers && io && senderId) {
  const senderSocket = onlineUsers.get(senderId);

  if (senderSocket) {
    io.to(senderSocket).emit("messagesRead", {
      conversationId,
    });
  }
}
    }

    // 3. возвращаем сообщения
    const messages = await Message.find({ conversationId })
      .populate("senderId", "name avatar _id")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrCreateConversation = async (req, res) => {
  try {
    const { userId, listingId } = req.body;

    if (!userId || !listingId) {
      return res.status(400).json({
        message: "userId и listingId обязательны",
      });
    }

    // =====================================
    // Проверяем объявление
    // =====================================

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    // =====================================
    // Проверяем владельца объявления
    // =====================================

    if (
      listing.user.toString() !==
      userId.toString()
    ) {
      return res.status(400).json({
        message: "Продавец не является владельцем объявления",
      });
    }

    // =====================================
    // Нельзя написать самому себе
    // =====================================

    if (
      String(req.user._id) ===
      String(userId)
    ) {
      return res.status(400).json({
        message: "Нельзя написать самому себе",
      });
    }

    // =====================================
    // Проверяем разрешён ли чат
    // =====================================

    if (listing.allowChat === false) {
      return res.status(403).json({
        message: "Продавец отключил возможность написать ему",
      });
    }

    // =====================================
    // Ищем существующий диалог
    // =====================================

    let conversation = await Conversation.findOne({
      members: {
        $all: [req.user._id, userId],
      },
      listing: listingId,
    });

    // =====================================
    // Создаём новый
    // =====================================

    if (!conversation) {
      conversation = await Conversation.create({
        members: [
          req.user._id,
          userId,
        ],
        listing: listingId,
      });

      await Deal.create({
        listing: listingId,
        buyer: req.user._id,
        seller: userId,
        conversation: conversation._id,
      });
    }

    res.json(conversation);

  } catch (err) {
    console.error(
      "GET OR CREATE CONVERSATION ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};

export const getOrCreateAdminConversation = async (req, res) => {
  try {
    const admin = await User.findOne({
      role: "admin",
      isSupport: true,
      isBlocked: { $ne: true },
    }).select("_id name avatar role");

    if (!admin) {
      return res.status(404).json({
        message: "Администратор не найден",
      });
    }

    if (
      String(admin._id) ===
      String(req.user._id)
    ) {
      return res.status(400).json({
        message: "Вы являетесь администратором",
      });
    }

    let conversation = await Conversation.findOne({
      members: {
        $all: [
          req.user._id,
          admin._id,
        ],
      },
      listing: null,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        members: [
          req.user._id,
          admin._id,
        ],
        listing: null,
        lastMessage: "",
        lastSender: null,
      });
    }

    // Сразу возвращаем участников,
    // чтобы frontend мог открыть чат
    conversation = await Conversation.findById(
      conversation._id
    ).populate(
      "members",
      "name avatar role"
    );

    res.json(conversation);

  } catch (err) {
    console.error(
      "GET OR CREATE ADMIN CONVERSATION ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(
      req.params.id
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    const isMember = conversation.members.some(
      (memberId) =>
        String(memberId) === String(req.user._id)
    );

    if (!isMember) {
      return res.status(403).json({
        message: "Нет доступа",
      });
    }

    await Message.deleteMany({
      conversationId: req.params.id,
    });

    await conversation.deleteOne();

    res.json({
      message: "Диалог удален",
    });
  } catch (err) {
    console.error("DELETE CONVERSATION ERROR:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};
