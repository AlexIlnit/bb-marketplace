import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Deal from "../models/Deal.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import SupportRating from "../models/SupportRating.js";

const isSupportStaff = (user) =>
  user?.isSupport === true || user?.role === "admin";

const getSupportCustomerId = async (conversation) => {
  const memberIds = (conversation.members || []).map((member) =>
    String(member?._id || member)
  );

  const users = await User.find({
    _id: { $in: memberIds },
  })
    .select("_id role isSupport")
    .lean();

  const customer = users.find(
    (user) => !isSupportStaff(user)
  );

  return customer?._id || null;
};

// Сохраняем оценку независимо от существования переписки.
const saveSupportRatingRecord = async ({
  conversation,
  operatorId,
  rating,
  comment = "",
}) => {
  const normalizedOperatorId =
    operatorId?._id || operatorId;

  if (!normalizedOperatorId) {
    throw new Error("Не указан оператор поддержки");
  }

  const customerId = await getSupportCustomerId(conversation);

  const customer = customerId
    ? await User.findById(customerId)
        .select("name")
        .lean()
    : null;

  await SupportRating.findOneAndUpdate(
    { conversationId: conversation._id },
    {
      $setOnInsert: {
        conversationId: conversation._id,
        operator: normalizedOperatorId,
        customer: customerId,
        customerName:
          customer?.name ||
          conversation.visitorName ||
          "Гость",
        rating,
        comment,
        ratedAt: conversation.supportRatedAt || new Date(),
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    }
  );
};



export const getConversations = async (req, res) => {
  try {
   const conversations = await Conversation.find({
  members: req.user._id,
})
  .populate("members", "name email avatar role isSupport")
  .populate("supportAgent", "name email avatar role isSupport")
  .populate("supportClaimedBy", "name email avatar role isSupport")
  .sort({ updatedAt: -1 })
  .lean();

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

      const isSupportChat = !conversation.listing;

// Обращения поддержки показываются только в SupportWidget.
if (isSupportChat) {
  continue;
}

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
  ...conversation,
  otherUser,
  deal,
  isSupportChat,
  unreadCount,
  supportAgent: conversation.supportAgent || null,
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
    const { conversationId, text, images = [] } = req.body;

    const currentUserId = String(req.user._id);
    const messageText =
      typeof text === "string" ? text.trim() : "";

    // Проверяем идентификатор диалога.
    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    // Проверяем текст.
    if (messageText.length > 5000) {
      return res.status(400).json({
        message: "Сообщение слишком длинное",
      });
    }

    // Проверяем фотографии.
    if (!Array.isArray(images)) {
      return res.status(400).json({
        message: "Некорректный формат фотографий",
      });
    }

    if (images.length > 5) {
      return res.status(400).json({
        message: "Можно прикрепить не более 5 фотографий",
      });
    }

    const normalizedImages = [];

    for (const image of images) {
      if (typeof image !== "string") {
        return res.status(400).json({
          message: "Некорректная ссылка на фотографию",
        });
      }

      const imageUrl = image.trim();

      try {
        const parsedUrl = new URL(imageUrl);

        if (
          !["http:", "https:"].includes(parsedUrl.protocol) ||
          imageUrl.length > 2048
        ) {
          throw new Error("Invalid URL");
        }
      } catch {
        return res.status(400).json({
          message: "Некорректная ссылка на фотографию",
        });
      }

      normalizedImages.push(imageUrl);
    }

    // Нельзя отправлять полностью пустое сообщение.
    if (!messageText && normalizedImages.length === 0) {
      return res.status(400).json({
        message: "Добавьте текст или фотографию",
      });
    }

    const conversation = await Conversation.findById(
      conversationId
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    const members = conversation.members.map(String);
    const isMember = members.includes(currentUserId);

    const supportAgentId = conversation.supportAgent
      ? String(conversation.supportAgent)
      : null;

    const isAssignedSupportAgent =
      req.user.isSupport === true &&
      supportAgentId === currentUserId;

    if (!isMember && !isAssignedSupportAgent) {
      return res.status(403).json({
        message: "Нет доступа к этому диалогу",
      });
    }

    // Диалог без объявления считается обращением поддержки.
    const isSupportConversation = !conversation.listing;

    const isSupportOperator = isSupportStaff(req.user);

    // Проверяем закрепление обращения за оператором.
    if (isSupportConversation && isSupportOperator) {
      const claimedById = conversation.supportClaimedBy
        ? String(conversation.supportClaimedBy)
        : null;

      if (!claimedById) {
        return res.status(409).json({
          message:
            "Сначала нажмите «Ответить», чтобы взять обращение в работу",
          code: "SUPPORT_NOT_CLAIMED",
        });
      }

      if (claimedById !== currentUserId) {
        return res.status(403).json({
          message:
            "На это обращение уже отвечает другой оператор",
          code: "SUPPORT_CLAIMED_BY_OTHER",
          claimedBy: claimedById,
        });
      }
    }

    // Не разрешаем продолжать закрытые обращения поддержки.
    if (
      isSupportConversation &&
      conversation.status === "closed"
    ) {
      return res.status(403).json({
        message: "Разговор завершён. Начните новое обращение.",
        code: "CHAT_CLOSED",
      });
    }

    // Для обычных чатов проверяем статус сделки.
    if (!isSupportConversation) {
      const deal = await Deal.findOne({
        conversation: conversation._id,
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
    }

    // Определяем получателя.
    const otherMemberId = members.find(
      (memberId) => memberId !== currentUserId
    );

    let receiverId = null;

    if (isSupportConversation) {
      if (isSupportOperator) {
        const customerId =
          await getSupportCustomerId(conversation);

        receiverId = customerId
          ? String(customerId)
          : otherMemberId;
      } else {
        const assignedAgent =
          conversation.supportClaimedBy ||
          conversation.supportAgent;

        const assignedAgentId = String(
          assignedAgent?._id || assignedAgent || ""
        );

        if (
          assignedAgentId &&
          assignedAgentId !== currentUserId
        ) {
          receiverId = assignedAgentId;
        } else {
          const supportUser = await User.findOne({
            _id: { $ne: req.user._id },
            isBlocked: { $ne: true },
            $or: [
              { isSupport: true },
              { role: "admin" },
            ],
          })
            .select("_id")
            .lean();

          receiverId = supportUser
            ? String(supportUser._id)
            : null;
        }
      }
    } else {
      receiverId = otherMemberId;
    }

    const isGuestSupportConversation =
      isSupportConversation &&
      isSupportOperator &&
      Boolean(conversation.visitorId);

    if (
      (!receiverId || receiverId === currentUserId) &&
      !isGuestSupportConversation
    ) {
      if (isSupportConversation) {
        return res.status(503).json({
          message:
            "Сейчас нет доступного сотрудника поддержки. Попробуйте позже.",
          code: "SUPPORT_UNAVAILABLE",
        });
      }

      return res.status(400).json({
        message: "Не удалось определить получателя сообщения",
      });
    }

    // Сохраняем сообщение вместе с фотографиями.
    const message = await Message.create({
      conversationId: conversation._id,
      text: messageText,
      images: normalizedImages,
      senderId: req.user._id,
      receiverId: receiverId || null,
      senderType: "user",
      senderName: req.user.name || "",
    });

    const fullMessage = await Message.findById(message._id)
      .populate("senderId", "name avatar _id");

    // Обновляем последнее сообщение и время активности.
    const lastMessageText =
      messageText ||
      (normalizedImages.length > 0
        ? "📷 Фото"
        : "");

    await Conversation.findByIdAndUpdate(
      conversation._id,
      {
        $set: {
          lastMessage: lastMessageText,
          lastSender: req.user._id,
          updatedAt: new Date(),
        },
      }
    );

    // Уведомляем получателя через Socket.IO.
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    if (io && onlineUsers) {
      if (receiverId) {
        const receiverSocketId = onlineUsers.get(
          String(receiverId)
        );

        if (receiverSocketId) {
          io.to(receiverSocketId).emit(
            "newMessage",
            fullMessage
          );
        }
      }

      // Уведомляем всех сотрудников поддержки,
      // если клиент отправил сообщение в поддержку.
      if (
        isSupportConversation &&
        !isSupportOperator
      ) {
        const supportUsers = await User.find({
          _id: { $ne: req.user._id },
          isBlocked: { $ne: true },
          $or: [
            { isSupport: true },
            { role: "admin" },
          ],
        }).select("_id");

        for (const supportUser of supportUsers) {
          const supportUserId = String(supportUser._id);

          if (supportUserId === String(receiverId)) {
            continue;
          }

          const supportSocketId =
            onlineUsers.get(supportUserId);

          if (supportSocketId) {
            io.to(supportSocketId).emit(
              "newMessage",
              fullMessage
            );
          }
        }
      }
    }

    return res.status(201).json(fullMessage);
  } catch (err) {
    console.error("SEND MESSAGE ERROR:", err);

    return res.status(500).json({
      message: "Не удалось отправить сообщение",
    });
  }
};



export const getMessages = async (req, res) => {
  try {
    const conversationId = req.params.id;
    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    const userId = String(req.user._id);

    const isMember = conversation.members.some(
      (memberId) => String(memberId) === userId
    );
const isSupportOperator = isSupportStaff(req.user);

const canReadSupportQueue =
  isSupportOperator && !conversation.listing;

const isAssignedSupportAgent =
  isSupportOperator &&
  (
    String(conversation.supportAgent || "") === userId ||
    String(conversation.supportClaimedBy || "") === userId
  );

if (
  !isMember &&
  !isAssignedSupportAgent &&
  !canReadSupportQueue
) {
  return res.status(403).json({
    message: "Нет доступа к этому диалогу",
  });
}

    // Далее оставь существующий код:
    // обновление прочитанных сообщений,
    // уведомление через Socket.IO и получение сообщений.
 // 1. Отмечаем прочитанными только входящие сообщения
const readFilter = {
  conversationId: conversation._id,
  isRead: false,
};

if (!conversation.listing && isSupportOperator) {
  // Оператор читает сообщения клиента.
  const customerId = await getSupportCustomerId(conversation);

  const isAssigned =
    String(conversation.supportClaimedBy || "") === userId ||
    String(conversation.supportAgent || "") === userId;

  if (customerId && isAssigned) {
    readFilter.senderId = customerId;
  } else if (conversation.visitorId) {
    readFilter.senderType = "guest";
  } else {
    readFilter.receiverId = req.user._id;
  }
} else {
  // Обычный чат или клиентский чат поддержки.
  readFilter.receiverId = req.user._id;
}

const result = await Message.updateMany(
  readFilter,
  { $set: { isRead: true } }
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

    // Ищем только активное обращение.
    const activeConversation = await Conversation.findOne({
      members: userId,
      listing: null,
      status: "active",
    }).sort({ updatedAt: -1 });

    // Если активное обращение есть — возвращаем его.
    if (activeConversation) {
      const result = await Conversation.findById(
        activeConversation._id
      )
        .populate("members", "name avatar role isSupport")
        .populate("supportAgent", "name avatar role isSupport")
        .populate("supportClaimedBy", "name avatar role isSupport");

      return res.json(result);
    }

    // Закрытые обращения больше не блокируют создание нового.
    const conversation = await Conversation.create({
      members: [userId],
      listing: null,
      supportAgent: null,
      supportClaimedBy: null,
      supportClaimedAt: null,
      status: "active",
      lastMessage: "",
      lastSender: null,
    });

    const result = await Conversation.findById(conversation._id)
      .populate("members", "name avatar role isSupport")
      .populate("supportAgent", "name avatar role isSupport")
      .populate("supportClaimedBy", "name avatar role isSupport");

    return res.status(201).json(result);
  } catch (err) {
    console.error(
      "GET OR CREATE ADMIN CONVERSATION ERROR:",
      err
    );

    return res.status(500).json({
      message: "Не удалось открыть обращение в поддержку",
    });
  }
};

// =======================================
// Получить активное обращение поддержки
// БЕЗ создания нового обращения
// =======================================

export const getActiveAdminConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      members: req.user._id,
      listing: null,
      status: "active",
    })
      .sort({ updatedAt: -1 })
      .populate("members", "name email avatar role isSupport")
      .populate("supportAgent", "name email avatar role isSupport")
      .populate("supportClaimedBy", "name email avatar role isSupport");

    return res.status(200).json(conversation || null);
  } catch (error) {
    console.error("GET ACTIVE ADMIN CONVERSATION ERROR:", error);

    return res.status(500).json({
      message: "Не удалось восстановить обращение поддержки",
    });
  }
};

export const deleteConversation = async (req, res) => {
  try {
    // Удалять диалоги может только администратор.
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        message: "Удалять обращения может только администратор",
        code: "ADMIN_ONLY",
      });
    }

    const { id } = req.params;

    // Проверяем существование диалога.
    const conversation = await Conversation.findById(id);

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
        code: "CONVERSATION_NOT_FOUND",
      });
    }

    // Сохраняем оценку отдельно от обращения.
// Удаление переписки больше не затронет рейтинг оператора.
if (
  conversation.supportRating != null &&
  conversation.supportRating >= 1 &&
  conversation.supportRating <= 5
) {
  const operatorId =
    conversation.supportClaimedBy ||
    conversation.supportAgent;

  if (operatorId) {
    const customerId = await getSupportCustomerId(conversation);

    const customer = customerId
      ? await User.findById(customerId).select("name").lean()
      : null;

    await SupportRating.findOneAndUpdate(
      { conversationId: conversation._id },
      {
        $setOnInsert: {
          conversationId: conversation._id,
          operator: operatorId,
          customer: customerId,
          customerName:
            customer?.name || conversation.visitorName || "Гость",
          rating: conversation.supportRating,
          comment: conversation.supportRatingComment || "",
          ratedAt: conversation.supportRatedAt || new Date(),
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  }
}

    // Удаляем все сообщения, независимо от статуса диалога.
    await Message.deleteMany({
      conversationId: conversation._id,
    });

    // Удаляем связанную сделку, если она существует.
    await Deal.deleteMany({
      conversation: conversation._id,
    });

    // Удаляем сам диалог.
    await conversation.deleteOne();

    // Уведомляем подключённых пользователей и операторов.
    const io = req.app.get("io");

    if (io) {
      io.emit("conversationDeleted", {
        conversationId: String(conversation._id),
      });
    }

    return res.status(200).json({
      success: true,
      message: "Диалог успешно удалён",
      conversationId: String(conversation._id),
    });
  } catch (err) {
    console.error("DELETE CONVERSATION ERROR:", err);

    return res.status(500).json({
      message: "Не удалось удалить диалог",
    });
  }
};



export const closeSupportConversation = async (req, res) => {
  try {
    // Получаем Socket.IO ДО первого использования.
    const io = req.app.get("io");

    const conversation = await Conversation.findById(
      req.params.id
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    // Обращение поддержки не должно быть связано с объявлением.
    if (conversation.listing) {
      return res.status(400).json({
        message: "Это не чат поддержки",
      });
    }

    const userId = String(req.user._id);
    const isSupportOperator = isSupportStaff(req.user);

    const isMember = (conversation.members || []).some(
      (member) => String(member?._id || member) === userId
    );

    const claimedById = String(
      conversation.supportClaimedBy?._id ||
      conversation.supportClaimedBy ||
      ""
    );

    const supportAgentId = String(
      conversation.supportAgent?._id ||
      conversation.supportAgent ||
      ""
    );

    const isClaimedOperator =
      isSupportOperator &&
      (claimedById === userId || supportAgentId === userId);

    if (!isMember && !isClaimedOperator) {
      return res.status(403).json({
        message: "Нет доступа к этому диалогу",
      });
    }

    // Повторное завершение не должно вызывать ошибку.
    if (conversation.status === "closed") {
      return res.status(200).json({
        message: "Разговор уже завершён",
        conversation,
      });
    }

    conversation.status = "closed";
    conversation.closedAt = new Date();
    conversation.closedBy = req.user._id;

    await conversation.save();

    // Уведомляем клиентов и операторов о завершении.
    if (io) {
      io.emit("supportConversationClosed", {
        conversationId: String(conversation._id),
      });
    }

    return res.status(200).json({
      message: "Разговор успешно завершён",
      conversation,
    });
  } catch (err) {
    console.error(
      "CLOSE SUPPORT CONVERSATION ERROR:",
      err
    );

    return res.status(500).json({
      message: "Не удалось завершить разговор",
    });
  }
};



export const rateSupportConversation = async (req, res) => {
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

    const conversation = await Conversation.findById(req.params.id);

    if (!conversation) {
      return res.status(404).json({
        message: "Диалог не найден",
      });
    }

    const isMember = conversation.members.some(
      (memberId) => String(memberId) === String(req.user._id)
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
        message: "Оценить поддержку можно после завершения обращения",
      });
    }

    if (conversation.supportRating != null) {
      return res.status(400).json({
        message: "Вы уже оценили обслуживание",
      });
    }

    const operatorId =
      conversation.supportClaimedBy ||
      conversation.supportAgent;

    if (!operatorId) {
      return res.status(400).json({
        message: "У разговора не указан оператор",
      });
    }

    const normalizedComment =
      typeof comment === "string"
        ? comment.trim().slice(0, 1000)
        : "";

    conversation.supportRating = numericRating;
    conversation.supportRatedAt = new Date();
    conversation.supportRatingComment = normalizedComment;

    await conversation.save();

    // ВАЖНО: сохраняем оценку отдельно от переписки.
    await saveSupportRatingRecord({
      conversation,
      operatorId,
      rating: numericRating,
      comment: normalizedComment,
    });

    // Уведомляем оператора о новой оценке.
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    const operatorIdString = String(
      operatorId._id || operatorId
    );

    if (io && onlineUsers) {
      const socketId = onlineUsers.get(operatorIdString);

      if (socketId) {
        io.to(socketId).emit("supportRatingReceived", {
          conversationId: String(conversation._id),
          rating: numericRating,
        });
      }
    }

    return res.json({
      message: "Спасибо за вашу оценку!",
      conversation,
    });
  } catch (err) {
    console.error("RATE SUPPORT CONVERSATION ERROR:", err);

    return res.status(500).json({
      message: "Не удалось сохранить оценку",
    });
  }
};

export const getSupportConversations = async (req, res) => {
  try {
    if (!isSupportStaff(req.user)) {
      return res.status(403).json({
        message: "Нет доступа к обращениям поддержки",
      });
    }

   const conversations = await Conversation.find({
  listing: null,
})
  .populate(
    "members",
    "name email avatar role isSupport"
  )
  .populate(
    "supportAgent",
    "name email avatar role isSupport"
  )
  .populate(
    "supportClaimedBy",
    "name email avatar role isSupport"
  )
  .sort({ updatedAt: -1 })
  .lean();

    const result = await Promise.all(
      conversations.map(async (item) => {
        // Сначала определяем клиента.
        const customer =
  item.members?.find(
    (member) =>
      member.isSupport !== true &&
      member.role !== "admin"
  ) || null;

const [lastMessage, unreadCount] = await Promise.all([
  Message.findOne({
    conversationId: item._id,
  })
    .sort({ createdAt: -1 })
    .lean(),

  customer
    ? Message.countDocuments({
        conversationId: item._id,
        senderId: customer._id,
        isRead: false,
      })
    : item.visitorId
      ? Message.countDocuments({
          conversationId: item._id,
          senderType: "guest",
          isRead: false,
        })
      : Promise.resolve(0),
]);

return {
  ...item,
  customer: customer || null,
  visitorName: item.visitorName || "",
  visitorEmail: item.visitorEmail || "",
  lastMessage,
  unreadCount,
  isSupportChat: true,
};
      })
    );

    return res.status(200).json(result);
  } catch (error) {
    console.error(
      "GET SUPPORT CONVERSATIONS ERROR:",
      error
    );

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

const isSupportOperator = isSupportStaff(req.user);

const canReadSupportQueue =
  isSupportOperator && !conversation.listing;

if (!isMember && !canReadSupportQueue) {
  return res.status(403).json({
    message: "Нет доступа к этому диалогу",
  });
}

const readFilter = {
  conversationId: conversation._id,
  isRead: false,
};

if (!conversation.listing && isSupportOperator) {
  const customerId = await getSupportCustomerId(conversation);

  const isAssigned =
    String(conversation.supportClaimedBy || "") === userId ||
    String(conversation.supportAgent || "") === userId;

  if (customerId && isAssigned) {
    readFilter.senderId = customerId;
   } else if (conversation.visitorId) {
  readFilter.senderType = "guest";
  }
  else {
    readFilter.receiverId = req.user._id;
  }
} else {
  readFilter.receiverId = req.user._id;
}

const result = await Message.updateMany(
  readFilter,
  { $set: { isRead: true } }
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
export const claimSupportConversation = async (req, res) => {
  try {
    const userId = String(req.user._id);
   const isSupportOperator = isSupportStaff(req.user);

    if (!isSupportOperator) {
      return res.status(403).json({
        message: "Доступ только для операторов поддержки",
      });
    }

    const conversationId = req.params.id;

    // Сначала пробуем атомарно закрепить свободное обращение.
    const claimed = await Conversation.findOneAndUpdate(
  {
    _id: conversationId,
    listing: null,
    status: "active",
    supportClaimedBy: null,
  },
  {
  $set: {
    supportClaimedBy: req.user._id,
    supportClaimedAt: new Date(),
    supportAgent: req.user._id,
  },
  $addToSet: {
    members: req.user._id,
  },
},
  {
    returnDocument: "after",
    runValidators: true,
  }
)
  .populate("members", "name email avatar role isSupport")
  .populate("supportAgent", "name avatar role isSupport")
  .populate("supportClaimedBy", "name avatar role isSupport");

    let conversation = claimed;

    // Если не удалось закрепить, проверяем причину.
    if (!conversation) {
      conversation = await Conversation.findById(conversationId)
        .populate("members", "name email avatar role isSupport")
        .populate("supportAgent", "name avatar role isSupport")
        .populate("supportClaimedBy", "name avatar role isSupport");

      if (!conversation) {
        return res.status(404).json({
          message: "Обращение не найдено",
        });
      }

      if (conversation.listing) {
        return res.status(400).json({
          message: "Это не обращение поддержки",
        });
      }

      if (conversation.status === "closed") {
        return res.status(403).json({
          message: "Обращение уже завершено",
          code: "CHAT_CLOSED",
        });
      }

      // Повторное нажатие своего оператора разрешено.
      if (
        String(conversation.supportClaimedBy?._id || conversation.supportClaimedBy) !==
        userId
      ) {
        return res.status(409).json({
          message: "Это обращение уже взял другой оператор",
          code: "SUPPORT_ALREADY_CLAIMED",
          claimedBy: conversation.supportClaimedBy,
        });
      }
    }

    // Сообщаем открытым виджетам операторов,
    // что обращение закреплено.
    const io = req.app.get("io");

    if (io) {
      io.emit("supportConversationClaimed", {
        conversationId: String(conversation._id),
        claimedBy: {
          _id: userId,
          name: req.user.name || "Оператор поддержки",
        },
      });
    }

    return res.json({
      message: "Обращение закреплено за вами",
      conversation,
    });
  } catch (error) {
    console.error("CLAIM SUPPORT CONVERSATION ERROR:", error);

    return res.status(500).json({
      message: "Не удалось взять обращение в работу",
    });
  }
};

const getGuestSupportToken = (conversation) => {
  return jwt.sign(
    {
      type: "guest_support",
      conversationId: String(conversation._id),
      visitorId: conversation.visitorId,
    },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

// Создание или восстановление гостевого обращения.
export const createGuestSupportConversation = async (req, res) => {
  try {
    const visitorId = String(req.body.visitorId || "").trim();
    const visitorName = String(req.body.visitorName || "")
      .trim()
      .replace(/\s+/g, " ");
    const visitorEmail = String(req.body.visitorEmail || "")
      .trim()
      .toLowerCase();

    if (!visitorId || visitorId.length > 100) {
      return res.status(400).json({
        message: "Некорректный идентификатор посетителя",
      });
    }

    if (visitorName.length < 2 || visitorName.length > 50) {
      return res.status(400).json({
        message: "Имя должно содержать от 2 до 50 символов",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      visitorEmail.length > 254 ||
      !emailRegex.test(visitorEmail)
    ) {
      return res.status(400).json({
        message: "Введите корректный email",
      });
    }

    let conversation = await Conversation.findOne({
      visitorId,
      listing: null,
      status: "active",
    }).sort({ updatedAt: -1 });

    if (conversation) {
      // Обновляем контактные данные, если посетитель их изменил.
      conversation.visitorName = visitorName;
      conversation.visitorEmail = visitorEmail;
      await conversation.save();
    } else {
      conversation = await Conversation.create({
        members: [],
        listing: null,
        visitorId,
        visitorName,
        visitorEmail,
        supportAgent: null,
        supportClaimedBy: null,
        supportClaimedAt: null,
        status: "active",
        lastMessage: "",
        lastSender: null,
      });
    }

    const token = getGuestSupportToken(conversation);

    return res.status(200).json({
      conversation: {
        _id: conversation._id,
        visitorName: conversation.visitorName,
        visitorEmail: conversation.visitorEmail,
        status: conversation.status,
        supportRating: conversation.supportRating,
        supportRatingComment: conversation.supportRatingComment,
        supportRatingRequestedAt: conversation.supportRatingRequestedAt,
        supportRatedAt: conversation.supportRatedAt,
      },
      token,
    });
  } catch (error) {
    console.error("CREATE GUEST SUPPORT ERROR:", error);

    return res.status(500).json({
      message: "Не удалось открыть обращение в поддержку",
    });
  }
};

// Получение истории гостевого обращения.
// Получение сообщений и актуального состояния гостевого обращения.
export const getGuestSupportMessages = async (req, res) => {
  try {
    const { conversation } = req.guestSupport;

    // Повторно читаем обращение из базы,
    // чтобы получить актуальный статус и дату запроса оценки.
    const currentConversation = await Conversation.findById(
      conversation._id
    )
      .select(
        "_id status supportRating supportRatingComment supportRatedAt supportRatingRequestedAt closedAt"
      )
      .lean();

    if (!currentConversation) {
      return res.status(404).json({
        message: "Обращение не найдено",
      });
    }

    const messages = await Message.find({
      conversationId: conversation._id,
    })
      .populate("senderId", "name avatar _id")
      .sort({ createdAt: 1 })
      .lean();

    return res.json({
      messages,
      conversation: currentConversation,
    });
  } catch (error) {
    console.error("GET GUEST SUPPORT MESSAGES ERROR:", error);

    return res.status(500).json({
      message: "Не удалось загрузить сообщения",
    });
  }
};

// Отправка сообщения гостем.
export const sendGuestSupportMessage = async (req, res) => {
  try {
    const { conversation, visitorName } = req.guestSupport;
    const messageText = String(req.body.text || "").trim();

    if (conversation.status !== "active") {
      return res.status(403).json({
        message: "Обращение завершено. Начните новое обращение.",
        code: "CHAT_CLOSED",
      });
    }

    if (!messageText) {
      return res.status(400).json({
        message: "Сообщение не может быть пустым",
      });
    }

    if (messageText.length > 5000) {
      return res.status(400).json({
        message: "Сообщение слишком длинное",
      });
    }

    // Если обращение уже закреплено, адресуем сообщение оператору.
    // Если ещё нет — оставляем его в общей очереди.
    const operatorId =
      conversation.supportClaimedBy ||
      conversation.supportAgent ||
      null;

    const message = await Message.create({
      conversationId: conversation._id,
      text: messageText,
      senderId: null,
      receiverId: operatorId,
      senderType: "guest",
      senderName: visitorName,
      isRead: false,
    });

    conversation.lastMessage = messageText;
    conversation.lastSender = null;
    conversation.updatedAt = new Date();
    await conversation.save();

    const fullMessage = await Message.findById(message._id)
      .populate("senderId", "name avatar _id")
      .lean();

    // Уведомляем операторов через существующую систему Socket.IO.
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    if (io && onlineUsers) {
      const supportUsers = await User.find({
        isBlocked: { $ne: true },
        $or: [{ isSupport: true }, { role: "admin" }],
      }).select("_id");

      for (const supportUser of supportUsers) {
        const socketId = onlineUsers.get(String(supportUser._id));

        if (socketId) {
          io.to(socketId).emit("newMessage", fullMessage);
        }
      }
    }

    return res.status(201).json(fullMessage);
  } catch (error) {
    console.error("SEND GUEST SUPPORT MESSAGE ERROR:", error);

    return res.status(500).json({
      message: "Не удалось отправить сообщение",
    });
  }
};

// Завершение гостевого обращения.
export const closeGuestSupportConversation = async (req, res) => {
  try {
    const { conversation } = req.guestSupport;

    if (conversation.status === "closed") {
      return res.json({
        message: "Разговор уже завершён",
        conversation,
      });
    }

    conversation.status = "closed";
    conversation.closedAt = new Date();
    conversation.closedBy = null;

    await conversation.save();

    const io = req.app.get("io");

    if (io) {
      io.emit("supportConversationClosed", {
        conversationId: String(conversation._id),
      });
    }

    return res.json({
      message: "Разговор успешно завершён",
      conversation,
    });
  } catch (error) {
    console.error("CLOSE GUEST SUPPORT ERROR:", error);

    return res.status(500).json({
      message: "Не удалось завершить разговор",
    });
  }
};

// Оценка гостевого обращения.
export const rateGuestSupportConversation = async (req, res) => {
  try {
    const { conversation } = req.guestSupport;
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

    if (conversation.listing) {
      return res.status(400).json({
        message: "Это не чат поддержки",
      });
    }

    if (conversation.status !== "closed") {
      return res.status(400).json({
        message: "Оценить поддержку можно после завершения обращения",
      });
    }

    if (conversation.supportRating != null) {
      return res.status(400).json({
        message: "Вы уже оценили обслуживание",
      });
    }

    const operatorId =
      conversation.supportClaimedBy ||
      conversation.supportAgent;

    if (!operatorId) {
      return res.status(400).json({
        message: "У разговора не указан оператор",
      });
    }

    const normalizedComment =
      typeof comment === "string"
        ? comment.trim().slice(0, 1000)
        : "";

    conversation.supportRating = numericRating;
    conversation.supportRatedAt = new Date();
    conversation.supportRatingComment = normalizedComment;

    await conversation.save();

    // Сохраняем оценку независимо от гостевой переписки.
    await saveSupportRatingRecord({
      conversation,
      operatorId,
      rating: numericRating,
      comment: normalizedComment,
    });

    // Уведомляем оператора.
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");

    const operatorIdString = String(
      operatorId._id || operatorId
    );

    if (io && onlineUsers) {
      const socketId = onlineUsers.get(operatorIdString);

      if (socketId) {
        io.to(socketId).emit("supportRatingReceived", {
          conversationId: String(conversation._id),
          rating: numericRating,
        });
      }
    }

    return res.json({
      message: "Спасибо за вашу оценку!",
      conversation,
    });
  } catch (error) {
    console.error(
      "RATE GUEST SUPPORT CONVERSATION ERROR:",
      error
    );

    return res.status(500).json({
      message: "Не удалось сохранить оценку",
    });
  }
};
// =======================================
// Количество непрочитанных сообщений поддержки
// для авторизованного клиента
// =======================================

export const getSupportUnreadCount = async (req, res) => {
  try {
    if (isSupportStaff(req.user)) {
      return res.status(200).json({
        unreadCount: 0,
      });
    }

    // Находим все обращения поддержки текущего пользователя.
    const conversations = await Conversation.find({
      members: req.user._id,
      listing: null,
    })
      .select("_id")
      .lean();

    if (!conversations.length) {
      return res.status(200).json({
        unreadCount: 0,
      });
    }

    const conversationIds = conversations.map(
      (conversation) => conversation._id
    );

    // Считаем только входящие непрочитанные сообщения.
    const unreadCount = await Message.countDocuments({
      conversationId: { $in: conversationIds },
      receiverId: req.user._id,
      isRead: false,
    });

    return res.status(200).json({
      unreadCount,
    });
  } catch (error) {
    console.error(
      "GET SUPPORT UNREAD COUNT ERROR:",
      error
    );

    return res.status(500).json({
      message: "Не удалось получить количество непрочитанных сообщений",
    });
  }
};