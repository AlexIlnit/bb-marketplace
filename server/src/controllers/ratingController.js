import Rating from "../models/Rating.js";
import Deal from "../models/Deal.js";
import User from "../models/User.js";
import { createNotification } from "../utils/createNotification.js";

// =====================================================
// СОЗДАТЬ ОТЗЫВ
// =====================================================

export const createRating = async (req, res) => {
  try {
    const {
      dealId,
      stars,
      comment,
    } = req.body;

    const deal = await Deal.findById(dealId)
      .populate("listing");

    if (!deal) {
      return res.status(404).json({
        message: "Сделка не найдена",
      });
    }

    if (deal.status !== "completed") {
      return res.status(400).json({
        message: "Сделка еще не завершена",
      });
    }

    const userId = req.user._id.toString();

    let seller;
    let buyer;

    // ==========================================
    // Отзыв оставляет продавец
    // ==========================================

    if (deal.seller.toString() === userId) {
      seller = deal.buyer;
      buyer = deal.seller;
    }

    // ==========================================
    // Отзыв оставляет покупатель
    // ==========================================

    else if (deal.buyer.toString() === userId) {
      seller = deal.seller;
      buyer = deal.buyer;
    }

    else {
      return res.status(403).json({
        message: "Вы не участник сделки",
      });
    }

    // ==========================================
    // Проверяем существующий отзыв
    // ==========================================

    const exists = await Rating.findOne({
      seller,
      buyer,
      listing: deal.listing._id,
    });

    if (exists) {
      return res.status(400).json({
        message: "Вы уже оставили отзыв",
      });
    }

    // ==========================================
    // Создаем отзыв
    // ==========================================

    const rating = await Rating.create({
      seller,
      buyer,
      listing: deal.listing._id,
      stars,
      comment: comment || "",
    });
    // ==========================================
    // Пересчитываем рейтинг
    // ==========================================

    const ratings = await Rating.find({
      seller,
    });

    const count = ratings.length;

    const average =
      ratings.reduce(
        (sum, r) => sum + r.stars,
        0
      ) / count;

    await User.findByIdAndUpdate(
      seller,
      {
        rating: {
          average: Number(
            average.toFixed(1)
          ),
          count,
        },
      }
    );

    // ==========================================
    // Отмечаем оставившего отзыв
    // ==========================================

    if (
      deal.buyer.toString() === userId
    ) {
      deal.buyerRated = true;
    }

    if (
      deal.seller.toString() === userId
    ) {
      deal.sellerRated = true;
    }

    await deal.save();

    // ==========================================
    // Данные автора отзыва
    // ==========================================

    const author = await User.findById(
      req.user._id
    ).select("name");

    const authorName =
      author?.name || "Пользователь";

    // ==========================================
    // УВЕДОМЛЕНИЕ О НОВОМ ОТЗЫВЕ
    // ==========================================

try {
  await createNotification(
    seller.toString(),
    "Пользователь оставил вам новый отзыв ⭐",
    "success",
    `/profile?review=${rating._id}`
  );

  

} catch (notificationError) {
  console.error(
    "RATING NOTIFICATION ERROR:",
    notificationError
  );
} 
    // ==========================================
    // Ответ
    // ==========================================

    res.status(201).json({
      message: "Отзыв добавлен",
      deal,
      rating,
    });

  } catch (err) {
    console.error(
      "CREATE RATING ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


// =====================================================
// ПОЛУЧИТЬ ОТЗЫВЫ ПРОДАВЦА
// =====================================================

export const getSellerRatings = async (
  req,
  res
) => {
  try {
    const ratings =
      await Rating.find({
        seller: req.params.sellerId,
      })
        .populate(
          "buyer",
          "name avatar"
        )
        .populate(
          "seller",
          "name avatar"
        )
        .populate(
          "listing",
          "title"
        )
        .sort({
          createdAt: -1,
        });

    res.json(ratings);

  } catch (err) {
    console.error(
      "GET SELLER RATINGS ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


// =====================================================
// ПУБЛИЧНАЯ ЛЕНТА ОТЗЫВОВ ZEO
// GET /ratings/public?page=1&limit=10
// =====================================================

export const getPublicRatings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      20,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const [ratings, total] = await Promise.all([
      Rating.find({})
        .populate("buyer", "name avatar")
        .populate("seller", "name avatar")
        .populate("listing", "title slug")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Rating.countDocuments(),
    ]);

    res.json({
      ratings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (err) {
    console.error("GET PUBLIC RATINGS ERROR:", err);

    res.status(500).json({
      message: "Не удалось загрузить отзывы",
    });
  }
};


// =====================================================
// ОБЩАЯ СТАТИСТИКА ДОВЕРИЯ ZEO
// GET /ratings/stats
// =====================================================

export const getRatingStats = async (req, res) => {
  try {
    const [ratingStats, ratedUsers] = await Promise.all([
      Rating.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            average: { $avg: "$stars" },
            fiveStars: {
              $sum: {
                $cond: [{ $eq: ["$stars", 5] }, 1, 0],
              },
            },
            fourStars: {
              $sum: {
                $cond: [{ $eq: ["$stars", 4] }, 1, 0],
              },
            },
            threeStars: {
              $sum: {
                $cond: [{ $eq: ["$stars", 3] }, 1, 0],
              },
            },
            twoStars: {
              $sum: {
                $cond: [{ $eq: ["$stars", 2] }, 1, 0],
              },
            },
            oneStar: {
              $sum: {
                $cond: [{ $eq: ["$stars", 1] }, 1, 0],
              },
            },
          },
        },
      ]),

      User.countDocuments({
        "rating.count": { $gt: 0 },
      }),
    ]);

    const stats = ratingStats[0] || {
      total: 0,
      average: 0,
      fiveStars: 0,
      fourStars: 0,
      threeStars: 0,
      twoStars: 0,
      oneStar: 0,
    };

    res.json({
      totalReviews: stats.total,
      averageRating: Number(stats.average.toFixed(1)),
      ratedUsers,
      distribution: {
        5: stats.fiveStars,
        4: stats.fourStars,
        3: stats.threeStars,
        2: stats.twoStars,
        1: stats.oneStar,
      },
    });
  } catch (err) {
    console.error("GET RATING STATS ERROR:", err);

    res.status(500).json({
      message: "Не удалось загрузить статистику рейтингов",
    });
  }
};

// =====================================================
// ОТВЕТИТЬ НА ОТЗЫВ
// =====================================================

export const replyToRating = async (
  req,
  res
) => {
  try {
    const { text } = req.body;

    // ==========================================
    // Проверяем текст
    // ==========================================

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Введите текст ответа",
      });
    }

    const replyText = text.trim();

    if (replyText.length > 500) {
      return res.status(400).json({
        message:
          "Ответ не может быть длиннее 500 символов",
      });
    }

    // ==========================================
    // Находим отзыв
    // ==========================================

    const rating =
      await Rating.findById(
        req.params.ratingId
      )
        .populate(
          "buyer",
          "name avatar"
        )
        .populate(
          "seller",
          "name avatar"
        )
        .populate(
          "listing",
          "title"
        );

    if (!rating) {
      return res.status(404).json({
        message: "Отзыв не найден",
      });
    }

    // ==========================================
    // Только продавец может отвечать
    // ==========================================

    if (
      rating.seller._id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          "Вы не можете отвечать на этот отзыв",
      });
    }

    // ==========================================
    // Проверяем, новый это ответ или изменение
    // ==========================================

    const isNewReply =
      !rating.sellerReply?.text;

    const now = new Date();

    // ==========================================
    // Сохраняем ответ
    // ==========================================

    if (isNewReply) {
      rating.sellerReply = {
        text: replyText,
        createdAt: now,
        updatedAt: now,
      };
    } else {
      rating.sellerReply.text =
        replyText;

      rating.sellerReply.updatedAt =
        now;
    }

    await rating.save();

    // ==========================================
    // УВЕДОМЛЕНИЕ ПОКУПАТЕЛЮ
    // Только при первом ответе
    // ==========================================

    if (isNewReply) {
      try {
        const sellerName =
          rating.seller?.name ||
          "Продавец";

        await createNotification(
  rating.buyer._id,
  `${sellerName} ответил на ваш отзыв 💬`,
  "info",
  `/profile?review=${rating._id}`
);

        

      } catch (notificationError) {
        console.error(
          "REPLY NOTIFICATION ERROR:",
          notificationError
        );
      }
    }

    // ==========================================
    // Возвращаем обновленный отзыв
    // ==========================================

    const updatedRating =
      await Rating.findById(
        rating._id
      )
        .populate(
          "buyer",
          "name avatar"
        )
        .populate(
          "seller",
          "name avatar"
        )
        .populate(
          "listing",
          "title"
        );

    res.json({
      message: isNewReply
        ? "Ответ сохранен"
        : "Ответ изменен",

      rating: updatedRating,
    });

  } catch (err) {
    console.error(
      "REPLY TO RATING ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/**
 * УДАЛИТЬ ОТЗЫВ (ТОЛЬКО АДМИНИСТРАТОР)
 */
export const deleteRating = async (req, res) => {
  try {
    // Дополнительная проверка прав на сервере
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        message: "Недостаточно прав для удаления отзыва",
      });
    }

    const rating = await Rating.findById(
      req.params.ratingId
    );

    if (!rating) {
      return res.status(404).json({
        message: "Отзыв не найден",
      });
    }

    const sellerId = rating.seller.toString();
    const buyerId = rating.buyer.toString();
    const listingId = rating.listing.toString();

    // Удаляем отзыв
    await Rating.findByIdAndDelete(rating._id);

    // Пересчитываем рейтинг продавца
    const ratings = await Rating.find({
      seller: sellerId,
    }).select("stars");

    const count = ratings.length;

    const average = count
      ? ratings.reduce((sum, item) => sum + item.stars, 0) / count
      : 0;

    await User.findByIdAndUpdate(sellerId, {
      $set: {
        rating: {
          average: Number(average.toFixed(1)),
          count,
        },
      },
    });

    // Разрешаем повторно оставить отзыв по этой сделке
    // после удаления предыдущего отзыва администратором.
    const deals = await Deal.find({
      seller: sellerId,
      buyer: buyerId,
      listing: listingId,
    });

    for (const deal of deals) {
  if (buyerId === deal.buyer.toString()) {
    deal.buyerRated = false;
  }

  if (buyerId === deal.seller.toString()) {
    deal.sellerRated = false;
  }

  await deal.save();
}

    return res.json({
      message: "Отзыв успешно удалён",
      ratingId: rating._id,
      rating: {
        average: Number(average.toFixed(1)),
        count,
      },
    });

  } catch (err) {
    console.error("DELETE RATING ERROR:", err);

    return res.status(500).json({
      message: "Не удалось удалить отзыв",
    });
  }
};
