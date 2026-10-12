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
      .populate(
        "members",
        "name avatar role isSupport"
      )
      .populate(
        "supportAgent",
        "name avatar role isSupport"
      )
      .populate(
        "listing",
        "title images price"
      )
      .sort({
        updatedAt: -1,
      });

    const result = [];

    for (const conversation of conversations) {
      // =========================================================
      // ЗАЩИТА ОТ ПУСТЫХ ДИАЛОГОВ
      // =========================================================

      const hasMessages = await Message.exists({
        conversationId: conversation._id,
      });

      if (!hasMessages) {
        continue;
      }

      // =========================================================
      // ВТОРОЙ УЧАСТНИК
      // =========================================================

      const otherUser =
        conversation.members.find(
          (member) =>
            String(member._id) !==
            String(req.user._id)
        ) || null;

      // =========================================================
      // ЧАТ ПОДДЕРЖКИ
      //
      // Новый способ:
      // supportAgent существует → это support chat
      //
      // Fallback:
      // для старых чатов проверяем isSupport
      // =========================================================

      const isSupportChat =
        !conversation.listing &&
        (
          Boolean(conversation.supportAgent) ||
          conversation.members.some(
            (member) =>
              member.isSupport === true
          )
        );

      // =========================================================
      // НЕПРОЧИТАННЫЕ СООБЩЕНИЯ
      // =========================================================

      const unreadCount =
        await Message.countDocuments({
          conversationId: conversation._id,
          receiverId: req.user._id,
          isRead: false,
        });

      // =========================================================
      // СДЕЛКА
      // =========================================================

      let deal = null;

      if (conversation.listing) {
        deal = await Deal.findOne({
          conversation: conversation._id,
        });
      }

      // =========================================================
      // РЕЗУЛЬТАТ
      // =========================================================

      result.push({
        ...conversation.toObject(),

        otherUser,

        deal,

        isSupportChat,

        unreadCount,

        supportAgent:
          conversation.supportAgent || null,
      });
    }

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
    // Проверяем участника или назначенного оператора
    // =====================================

    const currentUserId = String(req.user._id);
    const supportAgentId = conversation.supportAgent
      ? String(conversation.supportAgent)
      : null;

    const isSupportConversation =
      !conversation.listing && Boolean(supportAgentId);

    const isMember = conversation.members.some(
      (memberId) => String(memberId) === currentUserId
    );

    const isAssignedSupportAgent =
      req.user.isSupport === true &&
      supportAgentId === currentUserId;

    if (!isMember && !isAssignedSupportAgent) {
      return res.status(403).json({
        message: "Нет доступа к этому диалогу",
      });
    }

    if (
      !conversation.listing &&
      conversation.status === "closed"
    ) {
      return res.status(403).json({
        message: "Разговор завершён. Начните новый разговор.",
        code: "CHAT_CLOSED",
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
      ["completed", "cancelled"].includes(deal.status)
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
    // ОПРЕДЕЛЯЕМ ПОЛУЧАТЕЛЯ
    // =====================================

    let receiverId;

    if (isSupportConversation) {
      if (currentUserId === supportAgentId) {
        // Оператор отвечает клиенту.
        receiverId = conversation.members.find(
          (memberId) =>
            String(memberId) !== supportAgentId
        );
      } else {
        // Клиент пишет назначенному оператору.
        receiverId = conversation.supportAgent;
      }
    } else {
      // Обычный чат по объявлению — без изменений.
      receiverId = conversation.members.find(
        (memberId) => String(memberId) !== currentUserId
      );
    }

    if (!receiverId || String(receiverId) === currentUserId) {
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
    const userId = req.user._id;

    // Администратор и оператор не создают обращения через виджет.
    if (req.user.role === "admin" || req.user.isSupport === true) {
      return res.status(403).json({
        message: "Сотрудникам поддержки нельзя создавать обращение через пользовательский виджет",
        code: "SUPPORT_STAFF_CANNOT_CREATE_CHAT",
      });
    }

    // Оператор определяется по isSupport, а не по role.
    const supportAgent = await User.findOne({
      isSupport: true,
      isBlocked: { $ne: true },
    }).sort({ createdAt: 1 });

    if (!supportAgent) {
      return res.status(503).json({
        message: "Сейчас нет доступных операторов поддержки",
        code: "NO_SUPPORT_AGENT",
      });
    }

    let conversation = await Conversation.findOne({
      members: { $all: [userId, supportAgent._id] },
      listing: null,
      supportAgent: supportAgent._id,
    })
      .populate("members", "name avatar role isSupport")
      .populate("supportAgent", "name avatar role isSupport")
      .sort({ updatedAt: -1 });

    // Закрытое и оценённое обращение не переиспользуем.
    if (
      conversation &&
      conversation.status === "closed" &&
      conversation.supportRating
    ) {
      conversation = null;
    }

    // Закрытое обращение без оценки оставляем для оценки.
    if (
      conversation &&
      conversation.status === "closed" &&
      !conversation.supportRating
    ) {
      return res.json(conversation);
    }

    if (!conversation) {
      conversation = await Conversation.create({
        members: [userId, supportAgent._id],
        listing: null,
        supportAgent: supportAgent._id,
        supportAgentAssignedAt: new Date(),
        status: "active",
        lastMessage: "",
        lastSender: null,
      });

      conversation = await Conversation.findById(conversation._id)
        .populate("members", "name avatar role isSupport")
        .populate("supportAgent", "name avatar role isSupport");
    }

    return res.json(conversation);
  } catch (err) {
    console.error("GET OR CREATE ADMIN CONVERSATION ERROR:", err);

    return res.status(500).json({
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
export const closeSupportConversation = async (req, res) => {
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
        message: "Нет доступа к этому диалогу",
      });
    }

    // Поддержка — это диалог без объявления
    if (conversation.listing) {
      return res.status(400).json({
        message: "Это не чат поддержки",
      });
    }

    if (conversation.status === "closed") {
      return res.json(conversation);
    }

    conversation.status = "closed";
    conversation.closedAt = new Date();
    conversation.closedBy = req.user._id;

    await conversation.save();

    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    if (io && onlineUsers) {
      const otherMember = conversation.members.find(
        (memberId) =>
          String(memberId) !== String(req.user._id)
      );

      if (otherMember) {
        const socketId = onlineUsers.get(
          String(otherMember)
        );

        if (socketId) {
          io.to(socketId).emit(
            "supportConversationClosed",
            {
              conversationId: String(
                conversation._id
              ),
            }
          );
        }
      }
    }

    res.json(conversation);
  } catch (err) {
    console.error(
      "CLOSE SUPPORT CONVERSATION ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


export const rateSupportConversation = async (
  req,
  res
) => {
  try {
    const { rating, comment } = req.body;

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        message: "Оценка должна быть от 1 до 5",
      });
    }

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
        message: "Нет доступа к этому диалогу",
      });
    }

    if (conversation.listing) {
      return res.status(400).json({
        message: "Это не чат поддержки",
      });
    }

    if (conversation.status !== "closed") {
      return res.status(400).json({
        message:
          "Сначала необходимо завершить разговор",
      });
    }

    if (conversation.supportRating) {
      return res.status(400).json({
        message: "Вы уже оценили обслуживание",
      });
    }

    conversation.supportRating = numericRating;
    conversation.supportRatedAt = new Date();

    if (typeof comment === "string") {
      conversation.supportRatingComment =
        comment.trim().slice(0, 1000);
    }

if (!conversation.supportAgent) {
  return res.status(400).json({
    message: "У разговора не указан оператор",
  });
}
    await conversation.save();

    // Сообщаем оператору об оценке
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    if (io && onlineUsers) {
      const otherMember = conversation.members.find(
        (memberId) =>
          String(memberId) !== String(req.user._id)
      );

      if (otherMember) {
        const socketId = onlineUsers.get(
          String(otherMember)
        );

        if (socketId) {
          io.to(socketId).emit(
            "supportRatingReceived",
            {
              conversationId: String(
                conversation._id
              ),
              rating: numericRating,
            }
          );
        }
      }
    }

    res.json({
      message: "Спасибо за вашу оценку!",
      conversation,
    });
  } catch (err) {
    console.error(
      "RATE SUPPORT CONVERSATION ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};
export const getSupportConversations = async (req, res) => {
  try {
    // Проверяем, что запрос выполняет оператор поддержки
    if (req.user?.isSupport !== true) {
      return res.status(403).json({
        message: "Доступ только для операторов поддержки",
      });
    }

    // Получаем обращения, назначенные именно этому оператору.
    // Не требуем, чтобы оператор обязательно был в members:
    // это поможет обнаружить старые обращения с некорректным members.
    const conversations = await Conversation.find({
      listing: null,
      supportAgent: req.user._id,
    })
      .populate("members", "name email avatar role isSupport")
      .populate("supportAgent", "name email avatar role isSupport")
      .sort({ updatedAt: -1 })
      .lean();

    const result = await Promise.all(
      conversations.map(async (conversation) => {
        const [lastMessage, unreadCount] = await Promise.all([
          Message.findOne({
            conversationId: conversation._id,
          })
            .sort({ createdAt: -1 })
            .lean(),

          Message.countDocuments({
            conversationId: conversation._id,
            receiverId: req.user._id,
            isRead: false,
          }),
        ]);

        const customer =
          conversation.members?.find(
            (member) =>
              String(member._id) !== String(req.user._id)
          ) || null;

        return {
          ...conversation,
          customer,
          lastMessage,
          unreadCount,
          isSupportChat: true,
        };
      })
    );

    return res.json(result);
  } catch (error) {
    console.error("GET SUPPORT CONVERSATIONS ERROR:", error);

    return res.status(500).json({
      message: "Не удалось загрузить обращения поддержки",
    });
  }
};
// =======================================
// Отметить сообщения диалога как прочитанные
// =======================================

export const markConversationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = String(req.user._id);

    const conversation = await Conversation.findById(id);

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    // Проверяем участника диалога.
    // Для поддержки учитываем также назначенного оператора.
    const isMember = conversation.members.some(
      (memberId) => String(memberId) === userId
    );

    const isAssignedSupportAgent =
      req.user.isSupport === true &&
      conversation.supportAgent &&
      String(conversation.supportAgent) === userId;

    const isAdmin = req.user.role === "admin";

    if (!isMember && !isAssignedSupportAgent && !isAdmin) {
      return res.status(403).json({
        message: "Нет доступа к этому диалогу",
      });
    }

    // Помечаем прочитанными только сообщения,
    // адресованные текущему пользователю.
    const result = await Message.updateMany(
      {
        conversationId: conversation._id,
        receiverId: req.user._id,
        isRead: false,
      },
      {
        $set: { isRead: true },
      }
    );

    // Уведомляем отправителя, если сообщения обновились.
    if (result.modifiedCount > 0) {
      const senderIds = [
        ...new Set(
          conversation.members
            .map(String)
            .filter((memberId) => memberId !== userId)
        ),
      ];

      const onlineUsers = req.app.get("onlineUsers");
      const io = req.app.get("io");

      if (onlineUsers && io) {
        for (const senderId of senderIds) {
          const socketId = onlineUsers.get(senderId);

          if (socketId) {
            io.to(socketId).emit("messagesRead", {
              conversationId: String(conversation._id),
            });
          }
        }
      }
    }

    return res.status(200).json({
      message: "Сообщения отмечены как прочитанные",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("MARK CONVERSATION AS READ ERROR:", error);

    return res.status(500).json({
      message: "Не удалось отметить сообщения как прочитанные",
    });
  }
};