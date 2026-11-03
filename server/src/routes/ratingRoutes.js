import express from "express";

import {
  authMiddleware,
  activeUserOnly,
} from "../middleware/auth.js";

import {
  createRating,
  getSellerRatings,
  replyToRating,
} from "../controllers/ratingController.js";

const router = express.Router();

// Создать отзыв
router.post(
  "/",
  authMiddleware,
  createRating
);

// Получить отзывы продавца — доступно всем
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

export default router;
