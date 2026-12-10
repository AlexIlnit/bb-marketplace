
import express from "express";

import {
  getListings,
  getListingBySlug,
  createListing,
  deleteListing,
  updateListing,
  promoteListing,
  getListingsCount,
  getRadarListings,
} from "../controllers/listingController.js";

import {
  authMiddleware,
  activeUserOnly,
} from "../middleware/auth.js";

import { upload } from "../middleware/upload.js";

const router = express.Router();

// Продвижение объявления
router.patch(
  "/:id/promote",
  authMiddleware,
  activeUserOnly,
  promoteListing
);

// Получение объявлений
router.get("/count", getListingsCount);
router.get("/radar", getRadarListings);
router.get("/", getListings);


// Получение одного объявления по красивому URL
router.get("/:slug", getListingBySlug);

// Удаление своего объявления
router.delete("/:id", authMiddleware, deleteListing);

// Редактирование объявления
router.put(
  "/:id",
  authMiddleware,
  activeUserOnly,
  upload.array("images", 5),
  updateListing
);

// Создание объявления
router.post(
  "/",
  authMiddleware,
  activeUserOnly,
  upload.array("images", 5),
  createListing
);

export default router;
