
import express from "express";

import {
  authMiddleware,
  optionalAuthMiddleware,
  activeUserOnly,
  moderatorOrAdmin,
} from "../middleware/auth.js";

import {
  getClubPosts,
  getClubPost,
  createClubPost,
  deleteClubPost,
  toggleClubPostLike,
  getClubComments,
  createClubComment,
  deleteClubComment,
  moderateClubPost,
  getPendingClubPosts,
  approveClubPost,
} from "../controllers/clubController.js";

const router = express.Router();

// Публичная лента — только одобренные публикации
router.get("/posts", optionalAuthMiddleware, getClubPosts);
router.get("/posts/:id", optionalAuthMiddleware, getClubPost);
router.get("/posts/:id/comments", optionalAuthMiddleware, getClubComments);

// Создание публикации — новая публикация получает статус pending
router.post(
  "/posts",
  authMiddleware,
  activeUserOnly,
  createClubPost
);

// Очередь модерации — только администратор и модератор
router.get(
  "/moderation",
  authMiddleware,
  moderatorOrAdmin,
  getPendingClubPosts
);

// Одобрение публикации
router.patch(
  "/posts/:id/approve",
  authMiddleware,
  moderatorOrAdmin,
  approveClubPost
);

// Удаление из очереди модерации
router.delete(
  "/moderation/:id",
  authMiddleware,
  moderatorOrAdmin,
  deleteClubPost
);

// Удаление публикации владельцем, администратором или модератором
router.delete(
  "/posts/:id",
  authMiddleware,
  deleteClubPost
);

// Изменение статуса публикации модератором
router.patch(
  "/posts/:id/moderation",
  authMiddleware,
  moderatorOrAdmin,
  moderateClubPost
);

// Лайки
router.post(
  "/posts/:id/like",
  authMiddleware,
  activeUserOnly,
  toggleClubPostLike
);

// Комментарии
router.post(
  "/posts/:id/comments",
  authMiddleware,
  activeUserOnly,
  createClubComment
);

router.delete(
  "/comments/:id",
  authMiddleware,
  deleteClubComment
);

export default router;
