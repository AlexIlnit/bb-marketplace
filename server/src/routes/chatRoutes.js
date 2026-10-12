import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { supportOnly } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import {
  getOrCreateConversation,
  sendMessage,
  getMessages,
  getConversations,
  getOrCreateAdminConversation,
  deleteConversation
 } from "../controllers/chatController.js";
 import { closeSupportConversation, rateSupportConversation} from "../controllers/chatController.js";
import { getSupportConversations} from "../controllers/chatController.js";
import { markConversationAsRead } from "../controllers/chatController.js";

const router = express.Router();

// 📌 создать или получить диалог
router.post("/conversation", authMiddleware, getOrCreateConversation);

// 📌 отправить сообщение
router.post("/message", authMiddleware, sendMessage);

// 📌 получить сообщения конкретного диалога
router.get("/messages/:id", authMiddleware, getMessages);

// 📌 список всех диалогов пользователя
router.get("/conversations", authMiddleware, getConversations);

router.post("/admin-conversation", authMiddleware, getOrCreateAdminConversation);

router.delete("/conversation/:id", authMiddleware, deleteConversation);

router.post("/conversation/:id/close", authMiddleware, closeSupportConversation);

router.post("/conversation/:id/rating", authMiddleware, rateSupportConversation);

router.get( "/support/conversations", authMiddleware, supportOnly, getSupportConversations);

router.patch("/conversation/:id/read", authMiddleware, markConversationAsRead);

export default router;