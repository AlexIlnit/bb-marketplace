import express from "express";

import {
  createReport,
  getReports,
  getMyReports,
  updateReport,
} from "../controllers/reportController.js";

import { authMiddleware } from "../middleware/auth.js";
import { deleteReport } from "../controllers/reportController.js";

const router = express.Router();

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Доступ разрешён только администраторам",
    });
  }

  next();
};

// Отправить жалобу
router.post("/", authMiddleware, createReport);

// Мои жалобы — доступно авторизованному пользователю
router.get("/my", authMiddleware, getMyReports);

// Все жалобы — только администратору
router.get("/", authMiddleware, adminOnly, getReports);

// Ответить на жалобу — только администратору
router.patch("/:id", authMiddleware, adminOnly, updateReport);

router.delete("/:id", authMiddleware, adminOnly, deleteReport);

export default router;