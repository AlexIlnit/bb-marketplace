
import express from "express";

import {
  authMiddleware,
  activeUserOnly,
} from "../middleware/auth.js";

import {
  createRating,
  getSellerRatings,
  getPublicRatings,
  getRatingStats,
  replyToRating,
  deleteRating,
} from "../controllers/ratingController.js";

const router = express.Router();

// Публичная статистика ZEO
router.get("/stats", getRatingStats);

// Публичная лента отзывов
router.get("/public", getPublicRatings);

// Создать отзыв
router.post(
  "/",
  authMiddleware,
  createRating
);

// Получить отзывы конкретного пользователя
router.get(
  "/:sellerId",
  getSellerRatings
);

// Ответить на отзыв или изменить ответ
router.patch(
  "/:ratingId/reply",
  authMiddleware,
  activeUserOnly,
  replyToRating
);

// Удалить отзыв — только администратор
router.delete(
  "/:ratingId",
  authMiddleware,
  deleteRating
);

export default router;
