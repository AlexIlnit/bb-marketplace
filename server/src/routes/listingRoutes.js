import express from "express";

import {
  getListings,
  getListingBySlug,
  getListingById,
  getPriceDropListings,
  createListing,
  deleteListing,
  updateListing,
  promoteListing,
  getListingsCount,
  getRadarListings,
  changeListingPrice,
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

// Изменение цены своего объявления
router.patch(
  "/:id/price",
  authMiddleware,
  activeUserOnly,
  changeListingPrice
);

// Получение объявлений
router.get("/count", getListingsCount);
router.get("/radar", getRadarListings);
router.get("/price-drop", getPriceDropListings);
router.get("/", getListings);

// Получение своего объявления по ID для редактирования
router.get(
  "/id/:id",
  authMiddleware,
  getListingById
);

// Получение объявления по красивому URL
router.get("/:slug", getListingBySlug);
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
