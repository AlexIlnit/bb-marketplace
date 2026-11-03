import Listing from "../models/Listing.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { createNotification } from "../utils/createNotification.js";
import SiteSettings from "../models/SiteSettings.js";

/* =====================================================
   GET ALL USERS — ADMIN
===================================================== */

export const getAdminUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -__v")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((user) => user._id);

    const listingStats = await Listing.aggregate([
      {
        $match: {
          user: { $in: userIds },
        },
      },
      {
        $group: {
          _id: "$user",

          listingsCount: {
            $sum: 1,
          },

          approvedCount: {
            $sum: {
              $cond: [
                { $eq: ["$status", "approved"] },
                1,
                0,
              ],
            },
          },

          pendingCount: {
            $sum: {
              $cond: [
                { $eq: ["$status", "pending"] },
                1,
                0,
              ],
            },
          },

          rejectedCount: {
            $sum: {
              $cond: [
                { $eq: ["$status", "rejected"] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const statsMap = new Map(
      listingStats.map((item) => [
        String(item._id),
        item,
      ])
    );

    const result = users.map((user) => {
      const stats =
        statsMap.get(String(user._id)) || {};

      return {
        ...user,

        listingsCount:
          stats.listingsCount || 0,

        approvedCount:
          stats.approvedCount || 0,

        pendingCount:
          stats.pendingCount || 0,

        rejectedCount:
          stats.rejectedCount || 0,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(
      "GET ADMIN USERS ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/* =====================================================
   GET ALL LISTINGS — ADMIN
===================================================== */

export const getAdminListings = async (req, res) => {
  try {
    const listings = await Listing.find()
      .populate(
        "user",
        "name email avatar phone role points rating createdAt"
      )
      .populate(
        "category",
        "name slug"
      )
      .sort({ createdAt: -1 })
      .lean();

    res.json(listings);
  } catch (err) {
    console.error(
      "GET ADMIN LISTINGS ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/* =====================================================
   APPROVE LISTING
===================================================== */


export const approveListing = async (req, res) => {
  try {
    // Проверяем объявление и его владельца.
    const currentListing = await Listing.findById(req.params.id);

    if (!currentListing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    let user = await User.findById(currentListing.user);

    if (!user) {
      return res.status(404).json({
        message: "Владелец объявления не найден",
      });
    }

    // Атомарно переводим объявление в approved.
    // Только один запрос сможет выполнить этот переход.
    const listing = await Listing.findOneAndUpdate(
      {
        _id: req.params.id,
        status: { $ne: "approved" },
      },
      {
        $set: { status: "approved" },
      },
      { new: true }
    );

    // Если объявление уже было одобрено,
    // повторно ничего не начисляем.
    if (!listing) {
      const existingListing = await Listing.findById(
        req.params.id
      );

      return res.json({
        success: true,
        listing: existingListing,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          points: user.points,
        },
        pointsAdded: 0,
        message: "Объявление уже опубликовано",
      });
    }

    let pointsAdded = 0;

    // Атомарно помечаем награду как выданную.
    // Если она уже выдавалась, запрос ничего не изменит.
    const rewardClaim = await Listing.findOneAndUpdate(
      {
        _id: listing._id,
        publicationRewardGranted: { $ne: true },
      },
      {
        $set: { publicationRewardGranted: true },
      },
      { new: true }
    );

    if (rewardClaim) {
      const settings = await SiteSettings.findOne().lean();

      const reward = Math.max(
        0,
        Math.floor(
          Number(settings?.publicationReward ?? 1)
        )
      );

      if (reward > 0) {
        await User.findByIdAndUpdate(
          listing.user,
          {
            $inc: { points: reward },
          }
        );

        pointsAdded = reward;
      }
    }

    // Получаем актуальные данные пользователя.
    user = await User.findById(listing.user);

    // Получаем актуальное объявление.
    const updatedListing = await Listing.findById(
      listing._id
    );

    await createNotification(
      listing.user,
      "Ваше объявление опубликовано ✅",
      "success",
      `/listing/${listing._id}`
    );

    return res.json({
      success: true,
      listing: updatedListing,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        points: user.points,
      },
      pointsAdded,
    });

  } catch (err) {
    console.error("APPROVE LISTING ERROR:", err);

    return res.status(500).json({
      message: "Не удалось одобрить объявление",
    });
  }
};



/* =====================================================
   REJECT LISTING
===================================================== */

export const rejectListing = async (req, res) => {
  try {
    const listing =
      await Listing.findByIdAndUpdate(
        req.params.id,
        {
          status: "rejected",
        },
        { returnDocument: "after" }
      );

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    res.json(listing);
  } catch (err) {
    console.error(
      "REJECT LISTING ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/* =====================================================
   DELETE LISTING
===================================================== */

export const deleteListing = async (req, res) => {
  try {
    const listing =
      await Listing.findByIdAndDelete(
        req.params.id
      );

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    res.json({
      message: "Объявление удалено",
    });
  } catch (err) {
    console.error(
      "DELETE LISTING ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/* =====================================================
   CHANGE ADMIN PASSWORD
===================================================== */

export const changeAdminPassword = async (
  req,
  res
) => {
  try {
    const {
      email,
      oldPassword,
      newPassword,
    } = req.body;

    const admin =
      await User.findOne({ email });

    if (!admin) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (admin.role !== "admin") {
      return res.status(403).json({
        message: "Not an admin",
      });
    }

    const isMatch =
      await bcrypt.compare(
        oldPassword,
        admin.password
      );

    if (!isMatch) {
      return res.status(400).json({
        message:
          "Old password is incorrect",
      });
    }

    if (
      !newPassword ||
      newPassword.length < 6
    ) {
      return res.status(400).json({
        message:
          "New password must contain at least 6 characters",
      });
    }

    const hashed =
      await bcrypt.hash(
        newPassword,
        10
      );

    admin.password = hashed;

    await admin.save();

    res.json({
      message:
        "Password updated successfully",
    });
  } catch (err) {
    console.error(
      "CHANGE ADMIN PASSWORD ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


/* =====================================================
   TOGGLE ADMIN
===================================================== */

export const toggleAdmin = async (
  req,
  res
) => {
  try {
    const user =
      await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message:
          "Пользователь не найден",
      });
    }

    if (
      String(user._id) ===
      String(req.user._id)
    ) {
      return res.status(400).json({
        message:
          "Нельзя изменить собственную роль",
      });
    }

    user.role =
      user.role === "admin"
        ? "user"
        : "admin";

    await user.save();

    const result =
      user.toObject();

    delete result.password;
    delete result.__v;

    res.json(result);
  } catch (err) {
    console.error(
      "TOGGLE ADMIN ERROR:",
      err
    );

    res.status(500).json({
      message: err.message,
    });
  }
};


export const getSupportRatings = async (req, res) => {
  try {
    // Все назначенные операторы, включая тех, у кого пока нет оценок.
    const operators = await User.find({
      isSupport: true,
    })
      .select("_id name email avatar role isSupport isBlocked")
      .sort({ name: 1 })
      .lean();

    // Все обращения, которым поставили оценку.
    const ratedConversations = await Conversation.find({
      supportAgent: { $ne: null },
      supportRating: { $gte: 1, $lte: 5 },
    })
      .populate("supportAgent", "_id name email avatar")
      .populate("members", "_id name email avatar")
      .sort({ supportRatedAt: -1 })
      .lean();

    // Подготавливаем статистику для каждого оператора.
    const statistics = new Map();

    for (const operator of operators) {
      statistics.set(String(operator._id), {
        _id: operator._id,
        operator,
        averageRating: 0,
        totalRatings: 0,
        fiveStars: 0,
        fourStars: 0,
        threeStars: 0,
        twoStars: 0,
        oneStar: 0,
      });
    }

    const reviews = [];

    for (const conversation of ratedConversations) {
      const operator = conversation.supportAgent;

      if (!operator?._id) continue;

      const operatorId = String(operator._id);

      // Не теряем статистику, если оператор уже снят с назначения.
      if (!statistics.has(operatorId)) {
        statistics.set(operatorId, {
          _id: operator._id,
          operator,
          averageRating: 0,
          totalRatings: 0,
          fiveStars: 0,
          fourStars: 0,
          threeStars: 0,
          twoStars: 0,
          oneStar: 0,
        });
      }

      const item = statistics.get(operatorId);
      const rating = Number(conversation.supportRating);

      item.totalRatings += 1;
      item.averageRating += rating;

      if (rating === 5) item.fiveStars += 1;
      if (rating === 4) item.fourStars += 1;
      if (rating === 3) item.threeStars += 1;
      if (rating === 2) item.twoStars += 1;
      if (rating === 1) item.oneStar += 1;

      const user =
        conversation.members?.find(
          (member) => String(member._id) !== operatorId
        ) || null;

      reviews.push({
        _id: conversation._id,
        user,
        operator,
        rating,
        comment: conversation.supportRatingComment || "",
        ratedAt: conversation.supportRatedAt,
      });
    }

    // Средний рейтинг.
    const result = Array.from(statistics.values())
      .map((item) => ({
        ...item,
        averageRating:
          item.totalRatings > 0
            ? Number(
                (item.averageRating / item.totalRatings).toFixed(2)
              )
            : 0,
      }))
      .sort((a, b) => {
        if (b.totalRatings !== a.totalRatings) {
          return b.totalRatings - a.totalRatings;
        }

        return String(a.operator?.name || "").localeCompare(
          String(b.operator?.name || ""),
          "ru"
        );
      });

    return res.json({
      operators: result,
      reviews: reviews.slice(0, 100),
    });
  } catch (error) {
    console.error("GET SUPPORT RATINGS ERROR:", error);

    return res.status(500).json({
      message: "Не удалось загрузить рейтинг поддержки",
    });
  }
};

export const toggleModerator = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({
        message: "Нельзя изменить собственную роль",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        message: "Администратору нельзя назначить роль модератора",
      });
    }

    user.role =
      user.role === "moderator" ? "user" : "moderator";

    await user.save();

    const result = user.toObject();

    delete result.password;
    delete result.__v;

    return res.json(result);
  } catch (error) {
    console.error("TOGGLE MODERATOR ERROR:", error);

    return res.status(500).json({
      message: "Не удалось изменить роль модератора",
    });
  }
};