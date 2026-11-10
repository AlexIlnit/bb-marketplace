
import express from "express";

import {
  authMiddleware,
  activeUserOnly,
} from "../middleware/auth.js";

import {
  createRating,
  getSellerRatings,
  replyToRating,
  deleteRating,
} from "../controllers/ratingController.js";

const router = express.Router();

// Создать отзыв
router.post(
  "/",
  authMiddleware,
  createRating
);

// Получить отзывы продавца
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
