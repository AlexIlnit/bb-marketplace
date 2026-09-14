
import express from "express";

import {
  getSiteSettings,
  updateSiteSettings,
} from "../controllers/siteSettingsController.js";

import { authMiddleware } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Публичное получение настроек
router.get("/", getSiteSettings);

// Только администратор может изменять настройки
router.put(
  "/",
  authMiddleware,
  adminOnly,
  updateSiteSettings
);

export default router;
