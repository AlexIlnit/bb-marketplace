import Conversation from "../models/Conversation.js";
import Deal from "../models/Deal.js";

// ========================================
// GET DEAL
// ========================================
// ========================================
// GET DEAL
// ========================================
export const getDeal = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    // ----------------------------------------
    // 1. Сначала ищем существующую сделку
    // ----------------------------------------
    let deal = await Deal.findOne({
      conversation: conversationId,
    })
      .populate("seller", "name avatar")
      .populate("buyer", "name avatar");

    // Если сделка уже существует —
    // Listing вообще не нужен для её загрузки.
    if (deal) {
      return res.json(deal);
    }

    // ----------------------------------------
    // 2. Ищем conversation
    // ----------------------------------------
    const conversation = await Conversation.findById(
      conversationId
    ).populate({
      path: "listing",
      populate: {
        path: "user",
        select: "_id name avatar",
      },
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    console.log("CONVERSATION:", {
      id: conversation._id.toString(),

      members: conversation.members?.map((id) =>
        id.toString()
      ),

      listingId:
        conversation.listing?._id?.toString() || null,
    });

    // ----------------------------------------
    // 3. Если объявление удалено
    // ----------------------------------------
    //
    // В этом случае сделки создать невозможно,
    // потому что Deal требует listing.
    //
    // Возвращаем null вместо 400, чтобы ChatRoom
    // просто не показывал блок сделки.
    //
    if (!conversation.listing) {
      console.log(
        "DEAL: объявление отсутствует, сделка не создаётся",
        {
          conversationId,
        }
      );

      return res.json(null);
    }

    // ----------------------------------------
    // 4. Находим продавца
    // ----------------------------------------
    const seller = conversation.listing.user?._id;

    if (!seller) {
      console.error(
        "DEAL ERROR: у объявления отсутствует listing.user"
      );

      return res.json(null);
    }

    // ----------------------------------------
    // 5. Находим покупателя
    // ----------------------------------------
    const buyer = conversation.members?.find(
      (id) =>
        id.toString() !== seller.toString()
    );

    if (!buyer) {
      console.error("DEAL ERROR: Buyer not found", {
        seller: seller.toString(),

        members:
          conversation.members?.map((id) =>
            id.toString()
          ),
      });

      return res.json(null);
    }

    // ----------------------------------------
    // 6. Создаём новую сделку
    // ----------------------------------------
    deal = await Deal.create({
      conversation: conversation._id,

      listing: conversation.listing._id,

      seller,

      buyer,

      status: "active",

      completionRequested: false,

      buyerConfirmed: false,
      sellerConfirmed: false,

      buyerRated: false,
      sellerRated: false,
    });

    // ----------------------------------------
    // 7. Возвращаем созданную сделку
    // ----------------------------------------
    deal = await Deal.findById(deal._id)
      .populate("seller", "name avatar")
      .populate("buyer", "name avatar");

    console.log(
      "DEAL CREATED:",
      deal._id.toString()
    );

    return res.json(deal);

  } catch (err) {
    console.error(
      "GET DEAL ERROR:",
      err
    );

    return res.status(500).json({
      message: err.message,
    });
  }
};


// ========================================
// REQUEST COMPLETION
// Только продавец
// ========================================
export const requestCompletion = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    const deal = await Deal.findOne({
      conversation: conversationId,
    });

    if (!deal) {
      return res.status(404).json({
        message: "Deal not found",
      });
    }

    // Проверяем пользователя
    if (
      deal.seller.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "Только продавец может завершить сделку",
      });
    }

    // Проверяем статус
    if (deal.status !== "active") {
      return res.status(400).json({
        message: "Сделка уже завершена или отменена",
      });
    }

    // Уже отправлял запрос
    if (deal.completionRequested) {
      return res.status(400).json({
        message:
          "Запрос на завершение уже отправлен",
      });
    }

    deal.completionRequested = true;

    await deal.save();

    // ВАЖНО:
    // возвращаем такую же структуру,
    // как getDeal()
    const updatedDeal = await Deal.findById(deal._id)
      .populate("seller", "name avatar")
      .populate("buyer", "name avatar");

    return res.json(updatedDeal);
  } catch (err) {
    console.error(
      "REQUEST COMPLETION ERROR:",
      err
    );

    return res.status(500).json({
      message: err.message,
    });
  }
};


// ========================================
// CONFIRM DEAL
// Только покупатель
// ========================================
export const confirmDeal = async (req, res) => {
  try {
    const { conversationId } = req.params;

    

    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    const deal = await Deal.findOne({
      conversation: conversationId,
    });

    if (!deal) {
      return res.status(404).json({
        message: "Deal not found",
      });
    }

    // Только покупатель
    if (
      deal.buyer.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "Только покупатель может подтвердить сделку",
      });
    }

    // Сделка должна быть активной
    if (deal.status !== "active") {
      return res.status(400).json({
        message:
          "Сделка уже завершена или отменена",
      });
    }

    // Продавец должен сначала нажать "Завершить"
    if (!deal.completionRequested) {
      return res.status(400).json({
        message:
          "Продавец еще не запросил завершение",
      });
    }

    // Завершаем сделку
    deal.status = "completed";
    deal.buyerConfirmed = true;
    deal.sellerConfirmed = true;

    await deal.save();

    const updatedDeal = await Deal.findById(
      deal._id
    )
      .populate("seller", "name avatar")
      .populate("buyer", "name avatar");

    return res.json(updatedDeal);
  } catch (err) {
    console.error(
      "CONFIRM DEAL ERROR:",
      err
    );

    return res.status(500).json({
      message: err.message,
    });
  }
};

// ========================================
// CANCEL DEAL
// ========================================
export const cancelDeal = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const {
      reason,
      comment,
    } = req.body;

    if (!conversationId) {
      return res.status(400).json({
        message: "conversationId обязателен",
      });
    }

    const deal = await Deal.findOne({
      conversation: conversationId,
    });

    if (!deal) {
      return res.status(404).json({
        message: "Сделка не найдена",
      });
    }

    if (deal.status !== "active") {
      return res.status(400).json({
        message:
          "Сделку нельзя отменить",
      });
    }

    deal.status = "cancelled";

    deal.cancelReason = reason || null;
    deal.cancelComment = comment || "";

    await deal.save();

    const updatedDeal = await Deal.findById(deal._id)
      .populate("seller", "name avatar")
      .populate("buyer", "name avatar");

    return res.json(updatedDeal);
  } catch (err) {
    console.error(
      "CANCEL DEAL ERROR:",
      err
    );

    return res.status(500).json({
      message: "Ошибка отмены сделки",
    });
  }
};