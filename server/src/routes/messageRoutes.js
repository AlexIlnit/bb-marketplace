import express from "express";
import { getUnreadMessagesCount } from "../controllers/messageController.js";
import { authMiddleware }  from "../middleware/auth.js";

const router = express.Router();

router.get("/unread-count", authMiddleware, getUnreadMessagesCount);

export default router;