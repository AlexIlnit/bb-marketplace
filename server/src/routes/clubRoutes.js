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
} from "../controllers/clubController.js";

const router = express.Router();

// Публичная лента
router.get("/posts", optionalAuthMiddleware, getClubPosts);
router.get("/posts/:id", optionalAuthMiddleware, getClubPost);
router.get("/posts/:id/comments", optionalAuthMiddleware, getClubComments);

// Публикации
router.post(
  "/posts",
  authMiddleware,
  activeUserOnly,
  createClubPost
);

router.delete(
  "/posts/:id",
  authMiddleware,
  deleteClubPost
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

// Модерация
router.patch(
  "/posts/:id/moderation",
  authMiddleware,
  moderatorOrAdmin,
  moderateClubPost
);

export default router;