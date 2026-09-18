import express from "express";

import {
  getDeal,
  confirmDeal,
  requestCompletion,
  cancelDeal,
} from "../controllers/dealController.js";

import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Получить сделку по conversationId
router.get(
  "/:conversationId",
  authMiddleware,
  getDeal
);

// Продавец просит завершить сделку
router.patch(
  "/:conversationId/request-completion",
  authMiddleware,
  requestCompletion
);

// Покупатель подтверждает завершение
router.patch(
  "/:conversationId/confirm",
  authMiddleware,
  confirmDeal
);

// Отмена сделки
router.patch(
  "/:conversationId/cancel",
  authMiddleware,
  cancelDeal
);

export default router;