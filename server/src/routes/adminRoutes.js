import express from "express";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { createNotification } from "../utils/createNotification.js";
import { authMiddleware } from "../middleware/auth.js";
import { changeAdminPassword, toggleAdmin, approveListing } from "../controllers/adminController.js";
import bcrypt from "bcryptjs";
import { getSupportRatings } from "../controllers/adminController.js";
import { toggleUserSupport } from "../controllers/toggleUserSupport.js";
import { supportOnly} from "../middleware/auth.js";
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

router.get("/listings", authMiddleware, adminOnly, async (req, res) => {
  const listings = await Listing.find()
    .populate("user")
    .populate("category", "name slug") // 👈 ДОБАВИТЬ
    .sort({ createdAt: -1 });

  res.json(listings);
});

router.patch("/listings/:id/approve", authMiddleware, adminOnly, approveListing);

router.patch("/listings/:id/reject", authMiddleware, adminOnly, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ message: "Listing не найден" });
    }

    listing.status = "rejected";
    await listing.save();

    await createNotification(
      listing.user,
      "Ваше объявление отклонено ❌. Исправьте его и отправьте снова.",
      "error"
    );

    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.delete("/listings/:id", authMiddleware, adminOnly, async (req, res) => {
  await Listing.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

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

router.patch("/users/:id/support", authMiddleware, adminOnly, toggleUserSupport);

router.get("/support/conversations", authMiddleware, supportOnly, getSupportConversations);

export default router;