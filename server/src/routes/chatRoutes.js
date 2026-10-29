import express from "express";
import { authMiddleware, supportOnly } from "../middleware/auth.js";

import {
  getOrCreateConversation,
  sendMessage,
  getMessages,
  getConversations,
  getOrCreateAdminConversation,
  deleteConversation,
  claimSupportConversation,
  closeSupportConversation,
  rateSupportConversation,
  getSupportConversations,
  markConversationAsRead,
} from "../controllers/chatController.js";

const router = express.Router();

// Создать или получить диалог
router.post("/conversation", authMiddleware, getOrCreateConversation);

// Отправить сообщение
router.post("/message", authMiddleware, sendMessage);

// Получить сообщения диалога
router.get("/messages/:id", authMiddleware, getMessages);

// Список диалогов пользователя
router.get("/conversations", authMiddleware, getConversations);

// Создать или получить диалог с поддержкой
router.post(
  "/admin-conversation",
  authMiddleware,
  getOrCreateAdminConversation
);

// Удалить диалог — проверка прав должна быть внутри контроллера
router.delete("/conversation/:id", authMiddleware, deleteConversation);

// Закрыть обращение поддержки
router.post(
  "/conversation/:id/close",
  authMiddleware,
  closeSupportConversation
);

// Оценить поддержку
router.post(
  "/conversation/:id/rating",
  authMiddleware,
  rateSupportConversation
);

// Список обращений для операторов
router.get(
  "/support/conversations",
  authMiddleware,
  supportOnly,
  getSupportConversations
);

// Отметить диалог прочитанным
router.patch(
  "/conversation/:id/read",
  authMiddleware,
  markConversationAsRead
);

// Закрепить обращение за оператором
router.post(
  "/support/conversations/:id/claim",
  authMiddleware,
  supportOnly,
  claimSupportConversation
);

export default router;