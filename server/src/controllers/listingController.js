import mongoose from "mongoose";
import Listing from "../models/Listing.js";
import { createNotification } from "../utils/createNotification.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";
import Category from "../models/Category.js";
import SiteSettings from "../models/SiteSettings.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Deal from "../models/Deal.js";



const transliterationMap = {
  а: "a", б: "b", в: "v", г: "g", д: "d",
  е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "i", к: "k", л: "l", м: "m", н: "n",
  о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch",
  ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "",
  э: "e", ю: "yu", я: "ya", ў: "u",
};
const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  if (
    value === true ||
    value === "true" ||
    value === 1 ||
    value === "1"
  ) {
    return true;
  }

  if (
    value === false ||
    value === "false" ||
    value === 0 ||
    value === "0"
  ) {
    return false;
  }

  throw new Error("Некорректное логическое значение");
};
const parseCharacteristics = (value, fallback = {}) => {
  if (value === undefined) return fallback;

  const parsed =
    typeof value === "string" ? JSON.parse(value) : value;

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    throw new Error("Некорректные характеристики");
  }

  return parsed;
};

const ALLOWED_CONDITIONS = new Set([
  "new",
  "used",
]);

const ALLOWED_SELLER_TYPES = new Set([
  "private",
  "business",
]);

const validateCharacteristics = (characteristics) => {
  for (const [key, value] of Object.entries(characteristics)) {
    if (!ALLOWED_CHARACTERISTICS.has(key)) {
      return `Недопустимая характеристика: ${key}`;
    }

    if (
      value === null ||
      value === undefined ||
      typeof value === "boolean" ||
      typeof value === "object"
    ) {
      return `Некорректное значение характеристики: ${key}`;
    }

    if (typeof value === "string" && value.length > 100) {
      return `Слишком длинное значение характеристики: ${key}`;
    }

    if (NUMERIC_CHARACTERISTICS.has(key)) {
      if (
        value === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
      ) {
        return `Некорректное числовое значение характеристики: ${key}`;
      }
    }
  }

  return null;
};

const isValidPrice = (value) => {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return false;
  }

  if (typeof value === "string" && !value.trim()) {
    return false;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0;
};
const validateListingFields = ({
  title,
  description,
  region,
  city,
  category,
}) => {
  if (
    typeof title !== "string" ||
    title.trim().length < 3 ||
    title.trim().length > 150
  ) {
    return "Название должно содержать от 3 до 150 символов";
  }

  if (
    typeof description !== "string" ||
    description.trim().length < 10 ||
    description.trim().length > 10000
  ) {
    return "Описание должно содержать от 10 до 10000 символов";
  }

  if (
    typeof region !== "string" ||
    !region.trim() ||
    region.trim().length > 100
  ) {
    return "Укажите корректную область";
  }

  if (
    typeof city !== "string" ||
    !city.trim() ||
    city.trim().length > 100
  ) {
    return "Укажите корректный город";
  }

  if (!mongoose.Types.ObjectId.isValid(category)) {
    return "Некорректная категория";
  }

  return null;
};

const uploadListingImage = (file) =>
  new Promise((resolve, reject) => {
    if (!file?.buffer) {
      return reject(new Error("Некорректный файл изображения"));
    }

    cloudinary.uploader
      .upload_stream(
        {
          folder: "listings",
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
        },
        (error, result) => {
          if (error) return reject(error);

          if (!result?.secure_url) {
            return reject(new Error("Не удалось загрузить изображение"));
          }

          resolve(result.secure_url);
        }
      )
      .end(file.buffer);
  });

const notifyAdminsAboutListing = async (listing) => {
  const admins = await User.find({
    role: "admin",
    isBlocked: { $ne: true },
  }).select("_id");

  await Promise.all(
    admins.map((admin) =>
      createNotification(
        admin._id,
        `Объявление "${listing.title}" ожидает модерации 📝`,
        "info"
      )
    )
  );
};

const notifyListingOwner = async (listing, message) => {
  await createNotification(listing.user, message, "info");
};

const getSafePage = (value, max = 10000) => {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed < 1) return 1;

  return Math.min(parsed, max);
};

const ALLOWED_CHARACTERISTICS = new Set([
  "brand",
  "model",
  "engine",
  "year",
  "mileage",
  "engineVolume",
  "loadCapacity",
  "ram",
  "storage",
  "rooms",
  "area",
  "livingArea",
  "kitchenArea",
  "floor",
  "floors",
  "yearBuilt",
  "age",
  "weight",
  "screenSize",
]);

const NUMERIC_CHARACTERISTICS = new Set([
  "year",
  "mileage",
  "engineVolume",
  "loadCapacity",
  "ram",
  "storage",
  "rooms",
  "area",
  "livingArea",
  "kitchenArea",
  "floor",
  "floors",
  "yearBuilt",
  "age",
  "weight",
  "screenSize",
]);

const createSlugBase = (title) => {
  return String(title || "")
    .toLowerCase()
    .trim()
    .split("")
    .map((char) => transliterationMap[char] ?? char)
    .join("")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "") || "obyavlenie";
};

const generateUniqueSlug = async (title) => {
  const baseSlug = createSlugBase(title);

  let slug = baseSlug;
  let counter = 2;

  while (await Listing.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};


const buildModerationChanges = (oldData, newData) => {
  const labels = {
    title: "Название",
    description: "Описание",
    price: "Цена",
    region: "Область",
    city: "Город",
    category: "Категория",
    condition: "Состояние",
    sellerType: "Тип продавца",
    showPhone: "Показ телефона",
    allowChat: "Общение в чате",
    images: "Фотографии",
    characteristics: "Характеристики",
  };

  const changes = [];

  for (const [field, newValue] of Object.entries(newData)) {
    const oldValue = oldData[field];

    const normalize = (value) => {
      if (value === undefined || value === null) return null;

      if (
  value?._bsontype === "ObjectId" ||
  value?.constructor?.name === "ObjectId"
) {
  return String(value);
}

      if (value?._id) return String(value._id);

      if (Array.isArray(value)) {
        return value.map(normalize);
      }

      if (typeof value === "object") {
        return Object.fromEntries(
          Object.entries(value)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([key, item]) => [key, normalize(item)])
        );
      }

      return value;
    };

    if (
      JSON.stringify(normalize(oldValue)) ===
      JSON.stringify(normalize(newValue))
    ) {
      continue;
    }

    changes.push({
      field,
      label: labels[field] || field,
      from: oldValue ?? null,
      to: newValue ?? null,
    });
  }

  return changes;
};

// =====================================
// Получить категорию и все её подкатегории
// =====================================

const getCategoryTreeIds = async (categoryId) => {
  const categories = await Category.find({})
    .select("_id parent")
    .lean();

  const childrenMap = new Map();

  for (const category of categories) {
    if (!category.parent) continue;

    const parentId = category.parent.toString();

    if (!childrenMap.has(parentId)) {
      childrenMap.set(parentId, []);
    }

    childrenMap.get(parentId).push(
      category._id.toString()
    );
  }

  const rootId = categoryId.toString();
  const ids = [];
  const visited = new Set();
  const queue = [rootId];

  for (let i = 0; i < queue.length; i++) {
    const currentId = queue[i];

    if (visited.has(currentId)) continue;

    visited.add(currentId);
    ids.push(currentId);

    const children = childrenMap.get(currentId) || [];
    queue.push(...children);
  }

  return ids;
};
// CREATE LISTING
export const createListing = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован. Размещение объявлений недоступно.",
      });
    }

    const {
      title,
      description,
      price,
      region,
      city,
      category,
      condition,
      sellerType,
      showPhone,
      allowChat,
      characteristics,
    } = req.body;

    const validationError = validateListingFields({
      title,
      description,
      region,
      city,
      category,
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    if (!isValidPrice(price)) {
      return res.status(400).json({
        message: "Укажите корректную цену",
      });
    }

    const listingCondition = condition || "used";
const listingSellerType = sellerType || "private";

if (!ALLOWED_CONDITIONS.has(listingCondition)) {
  return res.status(400).json({
    message: "Некорректное состояние товара",
  });
}

if (!ALLOWED_SELLER_TYPES.has(listingSellerType)) {
  return res.status(400).json({
    message: "Некорректный тип продавца",
  });
}

    const categoryExists = await Category.exists({
      _id: category,
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Категория не найдена",
      });
    }

    if (!req.files?.length) {
      return res.status(400).json({
        message: "Добавьте хотя бы одну фотографию",
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        message: "Можно добавить не более 5 фотографий",
      });
    }

    let parsedShowPhone;
let parsedAllowChat;

try {
  parsedShowPhone = parseBoolean(showPhone);
  parsedAllowChat = parseBoolean(allowChat);
} catch {
  return res.status(400).json({
    message: "Некорректные настройки способов связи",
  });
}

    if (!parsedShowPhone && !parsedAllowChat) {
      return res.status(400).json({
        message: "Выберите хотя бы один способ связи с покупателями.",
      });
    }

    let parsedCharacteristics;

try {
  parsedCharacteristics = parseCharacteristics(characteristics, {});
} catch {
  return res.status(400).json({
    message: "Некорректные характеристики",
  });
}

const characteristicsError =
  validateCharacteristics(parsedCharacteristics);

if (characteristicsError) {
  return res.status(400).json({
    message: characteristicsError,
  });
}

    const imageUrls = [];

    for (const file of req.files) {
      const imageUrl = await uploadListingImage(file);
      imageUrls.push(imageUrl);
    }

    const slug = await generateUniqueSlug(title);

    const listing = await Listing.create({
      title: title.trim(),
      slug,
      description: description.trim(),
      price: Number(price),
      region: region.trim(),
      city: city.trim(),
      category,
      images: imageUrls,
      condition: listingCondition,
      sellerType: listingSellerType,
      user: req.user._id,
      status: "pending",
      showPhone: parsedShowPhone,
      allowChat: parsedAllowChat,
      characteristics: parsedCharacteristics,
    });

    // Ошибка уведомления не должна превращать успешное создание
    // объявления в ошибку для клиента.
   try {
  await notifyListingOwner(
    listing,
    "Ваше объявление отправлено на модерацию ⏳"
  );

  await notifyAdminsAboutListing(listing);
} catch (notificationError) {
  console.error(
    "CREATE LISTING NOTIFICATION ERROR:",
    notificationError
  );
}

    return res.status(201).json(listing);
  } catch (error) {
    console.error("CREATE LISTING ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Не удалось создать уникальный адрес объявления. Попробуйте ещё раз.",
      });
    }

    return res.status(500).json({
      message: "Не удалось создать объявление",
    });
  }
};
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getListings = async (req, res) => {
  try {
    const page = getSafePage(req.query.page, 10000);

const limit = 24;
const skip = (page - 1) * limit;

    const filter = {
      status: "approved"
    };
// console.log("========== GET LISTINGS ==========");
    // console.log("QUERY:", req.query);
    const city =
  typeof req.query.city === "string"
    ? req.query.city.trim()
    : "";

const region =
  typeof req.query.region === "string"
    ? req.query.region.trim()
    : "";

    const categorySlug =
  typeof req.query.category === "string"
    ? req.query.category.trim()
    : "";

if (categorySlug) {
  const category = await Category.findOne({
    slug: categorySlug,
  }).lean();

  if (!category) {
    return res.json({
      listings: [],
      total: 0,
      totalPages: 0,
    });
  }

  const categoryIds = await getCategoryTreeIds(
    category._id
  );

  filter.category = {
    $in: categoryIds.map(
      (id) => new mongoose.Types.ObjectId(id)
    ),
  };
}
    
    // 🔥 ПРЯМАЯ ФИЛЬТРАЦИЯ ПО ОБЛАСТЯМ И ГОРОДАМ
    if (city && city !== "Вся Беларусь" && city !== "Все города" && city !== "Все области") {
      // Если выбран конкретный город — фильтруем строго по нему
      filter.city = city;
    } else if (region && region !== "Вся Беларусь" && region !== "Все области" && region !== "Все города") {
      // Если город НЕ выбран (или выбран "Все города"), но выбрана область — фильтруем НАПРЯМУЮ по полю region
      filter.region = region;
    }

// =====================================
// СОСТОЯНИЕ ТОВАРА
// =====================================

const condition =
  typeof req.query.condition === "string"
    ? req.query.condition.trim()
    : "";

if (condition) {
  if (!ALLOWED_CONDITIONS.has(condition)) {
    return res.status(400).json({
      message: "Некорректное состояние товара",
    });
  }

  filter.condition = condition;
}

// =====================================
// ТИП ПРОДАВЦА
// =====================================

const sellerType =
  typeof req.query.sellerType === "string"
    ? req.query.sellerType.trim()
    : "";

if (sellerType) {
  if (!ALLOWED_SELLER_TYPES.has(sellerType)) {
    return res.status(400).json({
      message: "Некорректный тип продавца",
    });
  }

  filter.sellerType = sellerType;
}



if (
  (req.query.priceFrom !== undefined &&
    typeof req.query.priceFrom !== "string") ||
  (req.query.priceTo !== undefined &&
    typeof req.query.priceTo !== "string")
) {
  return res.status(400).json({
    message: "Некорректный диапазон цен",
  });
}

  const hasPriceFrom = req.query.priceFrom !== undefined &&
  req.query.priceFrom !== "";

const hasPriceTo = req.query.priceTo !== undefined &&
  req.query.priceTo !== "";

if (hasPriceFrom || hasPriceTo) {
  const priceFrom = hasPriceFrom
    ? Number(req.query.priceFrom)
    : null;

  const priceTo = hasPriceTo
    ? Number(req.query.priceTo)
    : null;

  if (
    (hasPriceFrom &&
      (!Number.isFinite(priceFrom) || priceFrom < 0)) ||
    (hasPriceTo &&
      (!Number.isFinite(priceTo) || priceTo < 0))
  ) {
    return res.status(400).json({
      message: "Некорректный диапазон цен",
    });
  }

  if (
    hasPriceFrom &&
    hasPriceTo &&
    priceFrom > priceTo
  ) {
    return res.status(400).json({
      message: "Минимальная цена не может быть больше максимальной",
    });
  }

  filter.price = {};

  if (hasPriceFrom) {
    filter.price.$gte = priceFrom;
  }

  if (hasPriceTo) {
    filter.price.$lte = priceTo;
  }
}

   if (typeof req.query.search === "string" && req.query.search.trim()) {
  filter.title = {
    $regex: escapeRegex(req.query.search.trim()),
    $options: "i",
  };
}
// =====================================
// ДИНАМИЧЕСКИЕ ХАРАКТЕРИСТИКИ
// =====================================
//
// Формат:
// characteristics_brand=BMW
// characteristics_model=3 Series
// characteristics_engine=Бензин
//
// В MongoDB:
// characteristics.brand
// characteristics.model
// characteristics.engine
// =====================================

for (const [key, value] of Object.entries(req.query)) {
  if (!key.startsWith("characteristics_")) {
    continue;
  }

  const characteristicName = key.slice("characteristics_".length);

  // Разрешаем только известные характеристики
  if (!ALLOWED_CHARACTERISTICS.has(characteristicName)) {
    continue;
  }
  if (typeof value !== "string") {
  return res.status(400).json({
    message: "Некорректное значение характеристики",
  });
}

  const fieldPath = `characteristics.${characteristicName}`;

  if (value === undefined || value === "") {
    continue;
  }

  if (NUMERIC_CHARACTERISTICS.has(characteristicName)) {
    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
      continue;
    }

    filter[fieldPath] = {
      $in: [numericValue, String(value)],
    };

    continue;
  }

  filter[fieldPath] = String(value);
}
    // console.log("FINAL FILTER 👉", filter);

  const now = new Date();

const topFilter = {
  $or: [
    { isTop: { $ne: true } },
    {
      isTop: true,
      topUntil: { $gt: now },
    },
  ],
};

const finalFilter = {
  ...filter,
  ...topFilter,
};

const listings = await Listing.find(finalFilter)
  .populate("category", "name slug")
  .sort({
    isTop: -1,
    createdAt: -1,
  })
  .skip(skip)
  .limit(limit);

const total = await Listing.countDocuments(finalFilter);
    res.json({
      listings,
      total,
      totalPages: Math.ceil(total / limit)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getListingBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    if (!slug || typeof slug !== "string") {
      return res.status(400).json({
        message: "Не указан адрес объявления",
      });
    }

    const listing = await Listing.findOne({
      slug,
      status: "approved",
    })
      .populate("user", "name avatar phone rating")
      .populate("category");

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    const sellerListingsCount = listing.user
      ? await Listing.countDocuments({
          user: listing.user._id,
          status: "approved",
        })
      : 0;

    const listingData = listing.toObject();

    if (listingData.showPhone === false && listingData.user) {
      delete listingData.user.phone;
    }

    return res.json({
      ...listingData,
      sellerListingsCount,
    });
  } catch (error) {
    console.error("GET LISTING BY SLUG ERROR:", error);

    return res.status(500).json({
      message: "Не удалось загрузить объявление",
    });
  }
};
// =====================================
// ПОЛУЧИТЬ СВОЁ ОБЪЯВЛЕНИЕ ПО ID
// Для редактирования в профиле
// =====================================

export const getListingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Некорректный ID объявления",
      });
    }

    const listing = await Listing.findById(id)
      .populate("category");

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    // Получать данные для редактирования может только владелец
    if (
  !listing.user ||
  listing.user.toString() !== req.user._id.toString()
) {
      return res.status(403).json({
        message: "Нет доступа к этому объявлению",
      });
    }

    return res.json({
      listing,
    });
  } catch (error) {
    console.error("GET LISTING BY ID ERROR:", error);

    return res.status(500).json({
      message: "Не удалось загрузить объявление",
    });
  }
};

export const deleteListing = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Некорректный ID объявления",
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    if (
      !listing.user ||
      listing.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Нет доступа",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован.",
      });
    }

    const conversations = await Conversation.find({
      listing: listing._id,
    }).select("_id");

    const conversationIds = conversations.map(
      (conversation) => conversation._id
    );

    if (conversationIds.length) {
      await Message.deleteMany({
        conversationId: { $in: conversationIds },
      });
    }

    await Deal.deleteMany({
      listing: listing._id,
    });

    await Conversation.deleteMany({
      listing: listing._id,
    });

    await listing.deleteOne();

    return res.json({
      message: "Объявление удалено",
    });
  } catch (error) {
    console.error("DELETE LISTING ERROR:", error);

    return res.status(500).json({
      message: "Не удалось удалить объявление",
    });
  }
};
export const updateListing = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Некорректный ID объявления",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован.",
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    if (
  !listing.user ||
  listing.user.toString() !== req.user._id.toString()
) {
  return res.status(403).json({
    message: "Нет доступа",
  });
}

    const {
      title,
      description,
      price,
      region,
      city,
      category,
      condition,
      sellerType,
      showPhone,
      allowChat,
      existingImages,
      characteristics,
    } = req.body;

    const validationError = validateListingFields({
      title,
      description,
      region,
      city,
      category,
    });

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    if (!isValidPrice(price)) {
      return res.status(400).json({
        message: "Укажите корректную цену",
      });
    }

    const listingCondition = condition || listing.condition || "used";
const listingSellerType = sellerType || listing.sellerType || "private";

if (!ALLOWED_CONDITIONS.has(listingCondition)) {
  return res.status(400).json({
    message: "Некорректное состояние товара",
  });
}

if (!ALLOWED_SELLER_TYPES.has(listingSellerType)) {
  return res.status(400).json({
    message: "Некорректный тип продавца",
  });
}

    const categoryExists = await Category.exists({
      _id: category,
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Категория не найдена",
      });
    }

    let parsedShowPhone;
let parsedAllowChat;

try {
  parsedShowPhone = parseBoolean(showPhone, listing.showPhone);
  parsedAllowChat = parseBoolean(allowChat, listing.allowChat);
} catch {
  return res.status(400).json({
    message: "Некорректные настройки способов связи",
  });
}

    if (!parsedShowPhone && !parsedAllowChat) {
      return res.status(400).json({
        message: "Выберите хотя бы один способ связи с покупателями.",
      });
    }

    let parsedCharacteristics;

try {
  parsedCharacteristics = parseCharacteristics(
    characteristics,
    listing.characteristics || {}
  );
} catch {
  return res.status(400).json({
    message: "Некорректные характеристики",
  });
}

const characteristicsError =
  validateCharacteristics(parsedCharacteristics);

if (characteristicsError) {
  return res.status(400).json({
    message: characteristicsError,
  });
}

    // Существующие изображения.
    // Если поле не передано, сохраняем прежние изображения.
    let currentImages = listing.images || [];

    if (existingImages !== undefined) {
      try {
        currentImages =
          typeof existingImages === "string"
            ? JSON.parse(existingImages)
            : existingImages;
      } catch {
        return res.status(400).json({
          message: "Некорректный список фотографий",
        });
      }

      if (!Array.isArray(currentImages)) {
        return res.status(400).json({
          message: "Некорректный список фотографий",
        });
      }
    }

    const allowedImages = new Set(listing.images || []);

    if (
      !currentImages.every(
        (url) =>
          typeof url === "string" &&
          allowedImages.has(url)
      )
    ) {
      return res.status(400).json({
        message: "Недопустимый список фотографий",
      });
    }

    const newFilesCount = req.files?.length || 0;

    // Проверяем количество до загрузки в Cloudinary.
    if (currentImages.length + newFilesCount === 0) {
      return res.status(400).json({
        message: "Добавьте хотя бы одну фотографию",
      });
    }

    if (currentImages.length + newFilesCount > 5) {
      return res.status(400).json({
        message: "Можно добавить не более 5 фотографий",
      });
    }

    const newImageUrls = [];

    for (const file of req.files || []) {
      const imageUrl = await uploadListingImage(file);
      newImageUrls.push(imageUrl);
    }

    const finalImages = [
      ...currentImages,
      ...newImageUrls,
    ];

    const nextPrice = Number(price);
    const currentPrice = Number(listing.price);
    const changedAt = new Date();

    const oldData = {
      title: listing.title,
      description: listing.description,
      price: listing.price,
      region: listing.region,
      city: listing.city,
      category: listing.category,
      condition: listing.condition,
      sellerType: listing.sellerType,
      showPhone: listing.showPhone,
      allowChat: listing.allowChat,
      images: listing.images,
      characteristics: listing.characteristics,
    };

    const newData = {
      title: title.trim(),
      description: description.trim(),
      price: nextPrice,
      region: region.trim(),
      city: city.trim(),
      category,
      condition: listingCondition,
      sellerType: listingSellerType,
      showPhone: parsedShowPhone,
      allowChat: parsedAllowChat,
      images: finalImages,
      characteristics: parsedCharacteristics,
    };

    const moderationChanges = buildModerationChanges(
      oldData,
      newData
    );

    // История всех изменений цены.
if (nextPrice !== currentPrice) {
  listing.priceHistory = [
    ...(listing.priceHistory || []),
    {
      from: currentPrice,
      to: nextPrice,
      changedAt,
    },
  ].slice(-20);
}

// Данные для раздела «Ценопад».
if (nextPrice < currentPrice) {
  listing.previousPrice = currentPrice;
  listing.priceChangedAt = changedAt;
} else if (nextPrice > currentPrice) {
  listing.previousPrice = null;
  listing.priceChangedAt = null;
}

    // Обновление объявления.
    listing.title = newData.title;
    listing.description = newData.description;
    listing.price = nextPrice;
    listing.region = newData.region;
    listing.city = newData.city;
    listing.category = category;
    listing.condition = newData.condition;
    listing.sellerType = newData.sellerType;
    listing.showPhone = parsedShowPhone;
    listing.allowChat = parsedAllowChat;
    listing.images = finalImages;
    listing.characteristics = parsedCharacteristics;

    listing.status = "pending";
    listing.isTop = false;
    listing.topUntil = null;

    listing.moderationChanges = {
      changedAt,
      changes: moderationChanges,
    };

    await listing.save();

    try {
  await notifyListingOwner(
    listing,
    "Ваше объявление отправлено на повторную модерацию ⏳"
  );

  await notifyAdminsAboutListing(listing);
} catch (notificationError) {
  console.error(
    "UPDATE LISTING NOTIFICATION ERROR:",
    notificationError
  );
}

    return res.json(listing);
  } catch (error) {
    console.error("UPDATE LISTING ERROR:", error);

    return res.status(500).json({
      message: "Не удалось обновить объявление",
    });
  }
};
export const getListingsCount = async (req, res) => {
  try {
    const filter = {
      status: "approved",
    };

    const city =
  typeof req.query.city === "string"
    ? req.query.city.trim()
    : "";

const region =
  typeof req.query.region === "string"
    ? req.query.region.trim()
    : "";

    // =====================================
    // ГОРОД
    // =====================================

    if (
      city &&
      city !== "Вся Беларусь" &&
      city !== "Все города" &&
      city !== "Все области"
    ) {
      // Если выбран конкретный город —
      // считаем только объявления этого города
      filter.city = city;
    }

    // =====================================
    // ОБЛАСТЬ
    // =====================================

    else if (
      region &&
      region !== "Вся Беларусь" &&
      region !== "Все области" &&
      region !== "Все города"
    ) {
      // Если город не выбран —
      // считаем объявления всей области
      filter.region = region;
    }

    const total = await Listing.countDocuments(filter);

    res.json({ total });

  } catch (error) {
    console.error("GET LISTINGS COUNT ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};
export const promoteListing = async (req, res) => {
  let chargedUserId = null;
  let chargedCost = 0;

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({
    message: "Некорректный ID объявления",
  });
}
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован.",
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    if (
  !listing.user ||
  listing.user.toString() !== req.user._id.toString()
) {
  return res.status(403).json({
    message: "Нет доступа",
  });
}
      

    if (listing.status !== "approved") {
      return res.status(400).json({
        message: "Продвигать можно только опубликованное объявление",
      });
    }

    const now = new Date();

    if (
      listing.isTop &&
      listing.topUntil &&
      new Date(listing.topUntil) > now
    ) {
      return res.status(400).json({
        message: "Объявление уже находится в ТОП",
      });
    }

    // Получаем актуальную стоимость из технических настроек
    const settings = await SiteSettings.findOne().lean();

    const COST = Math.max(
      1,
      Math.floor(Number(settings?.promotionCost) || 10)
    );

    // Атомарно списываем баллы.
    // Одновременные запросы не смогут потратить один баланс дважды.
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        isBlocked: { $ne: true },
        points: { $gte: COST },
      },
      {
        $inc: { points: -COST },
      },
      {
        returnDocument: "after",
      }
    );

    if (!updatedUser) {
      return res.status(400).json({
        message: `Недостаточно баллов. Для продвижения необходимо ${COST} баллов.`,
        required: COST,
        points: Number(user.points) || 0,
      });
    }

    chargedUserId = user._id;
    chargedCost = COST;

    // ТОП на 7 дней
    const topUntil = new Date();
    topUntil.setDate(topUntil.getDate() + 7);

    // Атомарно активируем ТОП, чтобы два запроса
    // не смогли одновременно продвинуть одно объявление.
    const updatedListing = await Listing.findOneAndUpdate(
      {
        _id: listing._id,
        user: user._id,
        status: "approved",
        $or: [
          { isTop: { $ne: true } },
          { topUntil: { $lte: now } },
          { topUntil: null },
        ],
      },
      {
        $set: {
          isTop: true,
          topUntil,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!updatedListing) {
      // Возвращаем списанные баллы, если объявление
      // уже успели продвинуть другим запросом.
      await User.updateOne(
        { _id: chargedUserId },
        { $inc: { points: chargedCost } }
      );

      chargedUserId = null;
      chargedCost = 0;

      return res.status(400).json({
        message: "Объявление уже находится в ТОП или недоступно для продвижения.",
      });
    }

    // Списание успешно завершено
    chargedUserId = null;
    chargedCost = 0;

    return res.json({
      message: "Объявление поднято в ТОП",
      listing: updatedListing,
      points: updatedUser.points,
      promotionCost: COST,
      topUntil,
    });

  } catch (error) {
    // Возвращаем баллы при неожиданной ошибке после списания
    if (chargedUserId && chargedCost > 0) {
      try {
        await User.updateOne(
          { _id: chargedUserId },
          { $inc: { points: chargedCost } }
        );
      } catch (refundError) {
        console.error("PROMOTION REFUND ERROR:", refundError);
      }
    }

    console.error("PROMOTE LISTING ERROR:", error);

    return res.status(500).json({
      message: "Не удалось продвинуть объявление",
    });
  }
};



export const changeListingPrice = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({
    message: "Некорректный ID объявления",
  });
}
    const userId = req.user?._id;
    const { price } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Необходима авторизация",
      });
    }

    if (!isValidPrice(price)) {
  return res.status(400).json({
    message: "Укажите корректную цену",
  });
}
     

    const nextPrice = Number(price);

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "Пользователь не найден",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован",
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    if (
  !listing.user ||
  listing.user.toString() !== userId.toString()
) {
  return res.status(403).json({
    message: "Вы не можете менять цену этого объявления",
  });
}

    if (listing.status !== "approved") {
      return res.status(400).json({
        message: "Изменять цену можно только у опубликованных объявлений",
      });
    }

    const currentPrice = Number(listing.price);

    if (nextPrice === currentPrice) {
      return res.status(400).json({
        message: "Новая цена совпадает с текущей",
      });
    }

    const changedAt = new Date();

    if (nextPrice < currentPrice) {
      listing.previousPrice = currentPrice;
      listing.priceChangedAt = changedAt;
    } else {
      listing.previousPrice = null;
      listing.priceChangedAt = null;
    }

    // Сохраняем историю изменения цены
    listing.priceHistory = [
  ...(listing.priceHistory || []),
  {
    from: currentPrice,
    to: nextPrice,
    changedAt,
  },
].slice(-20);

    listing.price = nextPrice;

    listing.moderationChanges = {
  changedAt,
  changes: buildModerationChanges(
    { price: currentPrice },
    { price: nextPrice }
  ),
};

    // Повторная модерация после изменения цены
    listing.status = "pending";

    // Сбрасываем активное продвижение
    listing.isTop = false;
    listing.topUntil = null;

    await listing.save();

// Уведомления — ошибки не должны отменять изменение цены
try {
  await notifyListingOwner(
    listing,
    "Цена изменена. Ваше объявление отправлено на повторную модерацию ⏳"
  );

  await notifyAdminsAboutListing(listing);
} catch (notificationError) {
  console.error(
    "CHANGE PRICE NOTIFICATION ERROR:",
    notificationError
  );
}

return res.json({
  message: "Цена изменена. Объявление отправлено на модерацию",
  listing,
});

    

  } catch (error) {
    console.error("CHANGE LISTING PRICE ERROR:", error);

    return res.status(500).json({
      message: "Не удалось изменить цену",
    });
  }
};



export const getRadarListings = async (req, res) => {
  try {
    const page = getSafePage(req.query.page, 10000);
    const limit = Math.min(
      24,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 12)
    );
    const skip = (page - 1) * limit;

    const mode = ["latest", "popular", "top", "discover"].includes(
      req.query.mode
    )
      ? req.query.mode
      : "latest";

    const filter = {
      status: "approved",
      slug: { $exists: true, $ne: "" },
    };

    // География — по той же логике, что и в каталоге
    const city =
  typeof req.query.city === "string"
    ? req.query.city.trim()
    : "";

const region =
  typeof req.query.region === "string"
    ? req.query.region.trim()
    : "";

    if (
      city &&
      city !== "Вся Беларусь" &&
      city !== "Все города" &&
      city !== "Все области"
    ) {
      filter.city = city;
    } else if (
      region &&
      region !== "Вся Беларусь" &&
      region !== "Все области" &&
      region !== "Все города"
    ) {
      filter.region = region;
    }

    // Поиск
    if (
  typeof req.query.search === "string" &&
  req.query.search.trim()
) {
  filter.title = {
    $regex: escapeRegex(req.query.search.trim()),
    $options: "i",
  };
}

   const categorySlug =
  typeof req.query.category === "string"
    ? req.query.category.trim()
    : "";

if (categorySlug) {
  const category = await Category.findOne({
    slug: categorySlug,
  }).lean();

  if (!category) {
    return res.json({
      listings: [],
      total: 0,
      page,
      totalPages: 0,
      hasMore: false,
    });
  }

  const categoryIds = await getCategoryTreeIds(
    category._id
  );

  filter.category = {
    $in: categoryIds.map(
      (id) => new mongoose.Types.ObjectId(id)
    ),
  };
}

    const now = new Date();

    // Только активное продвижение
    if (mode === "top") {
      filter.isTop = true;
      filter.topUntil = { $gt: now };
    }

    const total = await Listing.countDocuments(filter);

    let listings;

    if (mode === "discover") {
      // Случайная находка
      const sampled = await Listing.aggregate([
        { $match: filter },
        { $sample: { size: 1 } },
      ]);

      listings = await Listing.populate(sampled, {
        path: "category",
        select: "name slug",
      });
    } else {
      let sort = { createdAt: -1 };

      if (mode === "popular") {
        sort = {
          views: -1,
          createdAt: -1,
        };
      }

      if (mode === "top") {
        sort = {
          topUntil: -1,
          createdAt: -1,
        };
      }

      listings = await Listing.find(filter)
        .populate("category", "name slug")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean();
    }

    res.json({
      listings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: mode === "discover" ? false : page * limit < total,
    });
  } catch (error) {
    console.error("GET RADAR LISTINGS ERROR:", error);

    res.status(500).json({
      message: "Не удалось загрузить объявления Радара",
    });
  }
};
// =====================================
// ЦЕНОПАД ZEO
// =====================================


export const getPriceDropListings = async (req, res) => {
  try {
    const page = getSafePage(req.query.page, 10000);

    const limit = Math.min(
      48,
      Math.max(
        1,
        Number.parseInt(req.query.limit, 10) || 24
      )
    );

    const skip = (page - 1) * limit;

    // =========================================
    // ОСНОВНОЙ ФИЛЬТР
    // =========================================

    const filter = {
      status: "approved",
      previousPrice: { $gt: 0 },
      priceChangedAt: { $ne: null },
      $expr: {
        $gt: ["$previousPrice", "$price"],
      },
    };

    // =========================================
    // ГОРОД И ОБЛАСТЬ
    // =========================================

    const city =
  typeof req.query.city === "string"
    ? req.query.city.trim()
    : "";

const region =
  typeof req.query.region === "string"
    ? req.query.region.trim()
    : "";

    if (
      city &&
      city !== "Вся Беларусь" &&
      city !== "Все города" &&
      city !== "Все области"
    ) {
      filter.city = city;
    } else if (
      region &&
      region !== "Вся Беларусь" &&
      region !== "Все области" &&
      region !== "Все города"
    ) {
      filter.region = region;
    }

    // =========================================
    // КАТЕГОРИЯ И ВСЕ ЕЁ ПОДКАТЕГОРИИ
    // =========================================

    const categorySlug =
  typeof req.query.category === "string"
    ? req.query.category.trim()
    : "";

if (categorySlug) {
  const category = await Category.findOne({
    slug: categorySlug,
  }).lean();

  if (!category) {
    return res.json({
      listings: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
      hasMore: false,
    });
  }

  const categoryIds = await getCategoryTreeIds(
    category._id
  );

  filter.category = {
    $in: categoryIds.map(
      (id) => new mongoose.Types.ObjectId(id)
    ),
  };
}

    // =========================================
    // ОБЩЕЕ КОЛИЧЕСТВО
    // =========================================

    const total = await Listing.countDocuments(filter);

    // =========================================
    // СОРТИРОВКА
    // =========================================

    const sort =
      req.query.sort === "discount"
        ? {
            discountPercent: -1,
            priceChangedAt: -1,
            _id: -1,
          }
        : {
            priceChangedAt: -1,
            _id: -1,
          };

    // =========================================
    // ПОЛУЧЕНИЕ ОБЪЯВЛЕНИЙ
    // =========================================

    const listings = await Listing.aggregate([
      {
        $match: filter,
      },

      {
        $addFields: {
          discountAmount: {
            $subtract: [
              "$previousPrice",
              "$price",
            ],
          },

          discountPercent: {
            $multiply: [
              {
                $divide: [
                  {
                    $subtract: [
                      "$previousPrice",
                      "$price",
                    ],
                  },
                  "$previousPrice",
                ],
              },
              100,
            ],
          },
        },
      },

      {
        $sort: sort,
      },

      {
        $skip: skip,
      },

      {
        $limit: limit,
      },
    ]);

    // =========================================
    // ЗАПОЛНЕНИЕ КАТЕГОРИИ
    // =========================================

    await Listing.populate(listings, {
      path: "category",
      select: "name slug",
    });

    // =========================================
    // ОТВЕТ
    // =========================================

    return res.json({
      listings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });

  } catch (error) {
    console.error(
      "GET PRICE DROP LISTINGS ERROR:",
      error
    );

    return res.status(500).json({
      message: "Не удалось загрузить Ценопад",
    });
  }
};
