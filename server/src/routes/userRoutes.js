import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getMyListings, updateProfile} from "../controllers/userController.js";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import { CURRENT_CONSENT_VERSION } from "../config/consent.js";

const router = express.Router();

router.get("/my-listings", authMiddleware, getMyListings);

// Проверка актуальности согласия
router.get("/consent-status", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    const isCurrent =
      user.acceptedTerms === true &&
      user.acceptedTermsVersion === CURRENT_CONSENT_VERSION;

    return res.json({
      acceptedTerms: user.acceptedTerms,
      acceptedTermsVersion: user.acceptedTermsVersion,
      acceptedTermsDate: user.acceptedTermsDate,
      currentVersion: CURRENT_CONSENT_VERSION,
      requiresUpdate: !isCurrent,
    });
  } catch (err) {
    console.error("CONSENT STATUS ERROR:", err);

    return res.status(500).json({
      message: "Не удалось проверить согласие",
    });
  }
});

// Подтверждение актуальной редакции согласия
router.post("/accept-consent", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    // Не разрешаем подтверждать версию без явного действия.
    if (req.body.confirmed !== true) {
      return res.status(400).json({
        message: "Необходимо подтвердить согласие",
      });
    }

    user.acceptedTerms = true;
    user.acceptedTermsVersion = CURRENT_CONSENT_VERSION;
    user.acceptedTermsDate = new Date();
    user.consentStatus = "accepted";
    user.consentWithdrawnAt = null;

    await user.save();

    return res.json({
      message: "Новая редакция согласия подтверждена",
      acceptedTerms: user.acceptedTerms,
      acceptedTermsVersion: user.acceptedTermsVersion,
      acceptedTermsDate: user.acceptedTermsDate,
    });
  } catch (err) {
    console.error("ACCEPT CONSENT ERROR:", err);

    return res.status(500).json({
      message: "Не удалось сохранить согласие",
    });
  }
});

router.put("/avatar", authMiddleware, async (req, res) => {
  try {
    const { avatar } = req.body;

    if (typeof avatar !== "string" || avatar.length > 2048) {
      return res.status(400).json({
        message: "Некорректный адрес аватара",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    user.avatar = avatar;

    await user.save();

    return res.json({
      message: "Аватар обновлён",
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Ошибка обновления аватара:", error);

    return res.status(500).json({
      message: "Ошибка сервера",
    });
  }
});


router.get("/:id/profile", async (req, res) => {
  try {

    const user = await User.findById(req.params.id)
  .select("_id name avatar rating createdAt");

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден"
      });
    }

    const listings = await Listing.find({
      user: user._id,
      status: "approved"
    }).sort({
      createdAt: -1
    });

    res.json({
      user,
      listings
    });

  } catch (err) {
    res.status(500).json({
      message: err.message
    });
  }
});

router.post("/withdraw-consent", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (!user.acceptedTerms) {
      return res.status(400).json({
        message: "Согласие уже отозвано или отсутствует",
      });
    }

    user.acceptedTerms = false;
    user.consentStatus = "withdrawn";
    user.consentWithdrawnAt = new Date();

    await user.save();

    return res.json({
      message: "Отзыв согласия зарегистрирован",
      consentStatus: user.consentStatus,
      consentWithdrawnAt: user.consentWithdrawnAt,
    });
  } catch (err) {
    console.error("Withdraw consent error:", err);

    return res.status(500).json({
      message: "Не удалось отозвать согласие",
    });
  }
});

router.post("/restore-consent", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.acceptedTerms) {
      return res.status(400).json({
        message: "Согласие уже предоставлено",
      });
    }

    user.acceptedTerms = true;
    user.acceptedTermsVersion = CURRENT_CONSENT_VERSION;
    user.acceptedTermsDate = new Date();
    user.consentStatus = "accepted";
    user.consentWithdrawnAt = null;

    await user.save();

    return res.json({
      message: "Согласие на обработку персональных данных предоставлено",
      acceptedTerms: user.acceptedTerms,
      acceptedTermsVersion: user.acceptedTermsVersion,
      acceptedTermsDate: user.acceptedTermsDate,
      consentStatus: user.consentStatus,
      consentWithdrawnAt: user.consentWithdrawnAt,
    });
  } catch (err) {
    console.error("Restore consent error:", err);

    return res.status(500).json({
      message: "Не удалось восстановить согласие",
    });
  }
});

router.put("/profile", authMiddleware, updateProfile);

export default router;