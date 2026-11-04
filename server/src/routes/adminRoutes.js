import express from "express";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { createNotification } from "../utils/createNotification.js";
import { authMiddleware } from "../middleware/auth.js";
import { changeAdminPassword, toggleAdmin, approveListing, toggleModerator} from "../controllers/adminController.js";
import bcrypt from "bcryptjs";
import { getSupportRatings, clearSupportRatings, sendAdminNotification, addUserPoints} from "../controllers/adminController.js";
import { toggleUserSupport } from "../controllers/toggleUserSupport.js";
import { supportOnly, moderatorOrAdmin} from "../middleware/auth.js";
import { getSupportConversations } from "../controllers/chatController.js";


const router = express.Router();

/* ================= USERS ================= */

router.get("/users", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.aggregate([
      {
        $lookup: {
          from: "listings",
          localField: "_id",
          foreignField: "user",
          as: "listings"
        }
      },
      {
        $addFields: {
          listingsCount: { $size: "$listings" }
        }
      },
      {
        $project: {
          password: 0,
          listings: 0
        }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.delete("/users/:id", authMiddleware, adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

router.patch("/users/:id/moderator", authMiddleware, adminOnly, toggleModerator);

router.patch("/users/:id/admin", authMiddleware, adminOnly, toggleAdmin);

router.patch("/users/:id/block", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден"
      });
    }

    user.isBlocked = !user.isBlocked;

    await user.save();

    res.json(user);

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});


/* ================= LISTINGS ================= */

// Администратор видит все объявления.
// Модератор — только ожидающие модерации.
router.get(
  "/listings",
  authMiddleware,
  moderatorOrAdmin,
  async (req, res) => {
    try {
      const filter =
        req.user.role === "moderator"
          ? { status: "pending" }
          : {};

      const listings = await Listing.find(filter)
        .populate(
          "user",
          "name email avatar phone role points rating createdAt"
        )
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .lean();

      return res.json(listings);
    } catch (err) {
      console.error("GET ADMIN LISTINGS ERROR:", err);

      return res.status(500).json({
        message: "Не удалось загрузить объявления",
      });
    }
  }
);

// Одобрение — администратор или модератор.
router.patch(
  "/listings/:id/approve",
  authMiddleware,
  moderatorOrAdmin,
  approveListing
);

// Отклонение — администратор или модератор.
router.patch(
  "/listings/:id/reject",
  authMiddleware,
  moderatorOrAdmin,
  async (req, res) => {
    try {
      const listing = await Listing.findById(req.params.id);

      if (!listing) {
        return res.status(404).json({
          message: "Объявление не найдено",
        });
      }

      listing.status = "rejected";
      await listing.save();

      await createNotification(
        listing.user,
        "Ваше объявление отклонено ❌. Исправьте его и отправьте снова.",
        "error"
      );

      return res.json(listing);
    } catch (err) {
      console.error("REJECT LISTING ERROR:", err);

      return res.status(500).json({
        message: "Не удалось отклонить объявление",
      });
    }
  }
);

// Удаление объявлений — только администратор.
router.delete(
  "/listings/:id",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const listing = await Listing.findByIdAndDelete(
        req.params.id
      );

      if (!listing) {
        return res.status(404).json({
          message: "Объявление не найдено",
        });
      }

      return res.json({
        success: true,
      });
    } catch (err) {
      return res.status(500).json({
        message: err.message,
      });
    }
  }
);

router.put("/me/avatar", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar },
      { returnDocument: "after" }
    ).select("-password");

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
router.put("/me/password", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    await User.findByIdAndUpdate(req.user._id, {
      password: hash,
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/change-password", authMiddleware, changeAdminPassword);

router.get( "/support/ratings", authMiddleware, adminOnly, getSupportRatings);

router.delete("/support/ratings/:operatorId", authMiddleware, adminOnly, clearSupportRatings);

router.patch("/users/:id/support", authMiddleware, adminOnly, toggleUserSupport);

router.get("/support/conversations", authMiddleware, supportOnly, getSupportConversations);

router.post("/notifications/send", authMiddleware, adminOnly, sendAdminNotification);

router.post("/users/:userId/points", authMiddleware, adminOnly, addUserPoints);

export default router;