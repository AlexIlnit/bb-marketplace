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

  const ids = [categoryId.toString()];
  const queue = [categoryId.toString()];

  while (queue.length) {
    const parentId = queue.shift();

    for (const category of categories) {
      if (
        category.parent &&
        category.parent.toString() === parentId
      ) {
        const childId = category._id.toString();

        if (!ids.includes(childId)) {
          ids.push(childId);
          queue.push(childId);
        }
      }
    }
  }

  return ids;
};
// CREATE LISTING
export const createListing = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

if (user?.isBlocked) {
  return res.status(403).json({
    message: "Ваш аккаунт заблокирован. Размещение объявлений недоступно."
  });
}
    const { title, description, price, region, city, category, condition, sellerType, showPhone, allowChat, characteristics  } = req.body;

    const imageUrls = [];

if (req.files?.length) {
  for (const file of req.files) {
    const uploaded = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: "listings" },
        (err, result) => {
          if (err) reject(err);
          else resolve(result);
        }
      ).end(file.buffer);
    });

    imageUrls.push(uploaded.secure_url);
  }
}
let parsedCharacteristics = {};

if (characteristics) {
  try {
    parsedCharacteristics =
      typeof characteristics === "string"
        ? JSON.parse(characteristics)
        : characteristics;
  } catch (error) {
    return res.status(400).json({
      message: "Некорректные характеристики",
    });
  }
}
const slug = await generateUniqueSlug(title);
const listing = await Listing.create({
  title,
  slug,
  description,
  price,
  region,
  city,
  category,
  images: imageUrls,
  condition: condition || "used",
  sellerType: sellerType || "private",
  user: req.user._id,
  status: "pending",
  showPhone: showPhone !== "false",
  allowChat: allowChat !== "false",
  characteristics: parsedCharacteristics,
});

// =====================================
// Уведомление продавцу
// =====================================

await createNotification(
  req.user._id,
  "Ваше объявление отправлено на модерацию ⏳",
  "info"
);

// =====================================
// Уведомление администраторам
// =====================================

const admins = await User.find({
  role: "admin",
  isBlocked: { $ne: true },
}).select("_id");

await Promise.all(
  admins.map((admin) =>
    createNotification(
      admin._id,
      `Новое объявление "${listing.title}" ожидает модерации 📝`,
      "info"
    )
  )
);
    res.status(201).json(listing);
  } catch (error) {
    console.error("CREATE LISTING ERROR:", error);
    res.status(500).json({
      message: error.message
    });
  }
};
const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getListings = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = 24;
    const skip = (page - 1) * limit;

    const filter = {
      status: "approved"
    };
// console.log("========== GET LISTINGS ==========");
    // console.log("QUERY:", req.query);
    const city = req.query.city;
    const region = req.query.region; // Получаем область из фронтенда

    if (req.query.category) {
  const category = await Category.findOne({
    slug: req.query.category,
  }).lean();

  if (!category) {
    return res.json({
      listings: [],
      totalPages: 0,
    });
  }

  const categoryIds = await getCategoryTreeIds(
    category._id
  );

  filter.category = {
    $in: categoryIds,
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

    if (req.query.condition) {
      filter.condition = req.query.condition;
    }

    if (req.query.sellerType) {
      filter.sellerType = req.query.sellerType;
    }

    if (req.query.priceFrom || req.query.priceTo) {
      filter.price = {};

      if (req.query.priceFrom) {
        filter.price.$gte = Number(req.query.priceFrom);
      }

      if (req.query.priceTo) {
        filter.price.$lte = Number(req.query.priceTo);
      }
    }

   if (req.query.search) {
  filter.title = {
    $regex: escapeRegex(req.query.search),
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

  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    continue;
  }

  const characteristicName =
    key.replace("characteristics_", "");

  const fieldPath =
    `characteristics.${characteristicName}`;

  // Числовые значения
  //
  // В CreateListing значения из FormData
  // могут сохраняться как строки.
  //
  // Поэтому допускаем и число, и строку.
  if (
    [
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
    ].includes(characteristicName)
  ) {
    const numericValue = Number(value);

    if (!Number.isNaN(numericValue)) {
      filter[fieldPath] = {
        $in: [numericValue, String(value)],
      };
    } else {
      filter[fieldPath] = String(value);
    }

    continue;
  }

  // Обычные select/text характеристики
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

    if (!slug) {
      return res.status(400).json({
        message: "Не указан адрес объявления",
      });
    }

    const listing = await Listing.findOne({ slug })
      .populate(
        "user",
        "name email avatar phone rating"
      )
      .populate("category");

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено",
      });
    }

    const sellerListingsCount = await Listing.countDocuments({
      user: listing.user?._id,
      status: "approved",
    });

    const listingData = listing.toObject();

    if (listingData.showPhone === false && listingData.user) {
      delete listingData.user.phone;
    }

    res.json({
      ...listingData,
      sellerListingsCount,
    });
  } catch (error) {
    console.error("GET LISTING BY SLUG ERROR:", error);

    res.status(500).json({
      message: error.message,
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
    const listing = await Listing.findById(req.params.id);
    const user = await User.findById(req.user._id);

if (user?.isBlocked) {
  return res.status(403).json({
    message: "Ваш аккаунт заблокирован."
  });
}

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено"
      });
    }

    if (
      listing.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Нет доступа"
      });
    }

    // Находим все переписки по объявлению.
const conversations = await Conversation.find({
  listing: listing._id,
}).select("_id");

const conversationIds = conversations.map(
  (conversation) => conversation._id
);

// Удаляем сообщения этих переписок.
if (conversationIds.length) {
  await Message.deleteMany({
    conversationId: { $in: conversationIds },
  });
}

// Удаляем связанные сделки.
await Deal.deleteMany({
  listing: listing._id,
});

// Удаляем переписки.
await Conversation.deleteMany({
  listing: listing._id,
});

// Удаляем объявление.
await listing.deleteOne();

    res.json({
      message: "Объявление удалено"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
export const updateListing = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user?.isBlocked) {
      return res.status(403).json({
        message: "Ваш аккаунт заблокирован."
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Объявление не найдено"
      });
    }

    if (listing.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Нет доступа"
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
      characteristics
    } = req.body;

    let parsedCharacteristics = listing.characteristics || {};

if (characteristics !== undefined) {
  try {
    parsedCharacteristics =
      typeof characteristics === "string"
        ? JSON.parse(characteristics)
        : characteristics;
  } catch (error) {
    return res.status(400).json({
      message: "Некорректные характеристики",
    });
  }
}

    // Проверяем способы связи
    const parsedShowPhone =
      showPhone === undefined
        ? listing.showPhone
        : showPhone !== "false";

    const parsedAllowChat =
      allowChat === undefined
        ? listing.allowChat
        : allowChat !== "false";

    if (!parsedShowPhone && !parsedAllowChat) {
      return res.status(400).json({
        message: "Выберите хотя бы один способ связи с покупателями."
      });
    }

    // Существующие фотографии
    let currentImages = [];

    if (existingImages !== undefined) {
      try {
        currentImages = JSON.parse(existingImages);

        if (!Array.isArray(currentImages)) {
          currentImages = [];
        }
      } catch {
        return res.status(400).json({
          message: "Некорректный список фотографий"
        });
      }
    }

    // Загружаем новые фотографии
    const newImageUrls = [];

    if (req.files?.length) {
      for (const file of req.files) {
        const uploaded = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            {
              folder: "listings"
            },
            (err, result) => {
              if (err) {
                reject(err);
              } else {
                resolve(result);
              }
            }
          ).end(file.buffer);
        });

        newImageUrls.push(uploaded.secure_url);
      }
    }

    const finalImages = [
      ...currentImages,
      ...newImageUrls
    ];

    if (finalImages.length === 0) {
      return res.status(400).json({
        message: "Добавьте хотя бы одну фотографию"
      });
    }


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
  title,
  description,
  price: Number(price),
  region,
  city,
  category,
  condition: condition || "used",
  sellerType: sellerType || "private",
  showPhone: parsedShowPhone,
  allowChat: parsedAllowChat,
  images: finalImages,
  characteristics: parsedCharacteristics,
};

const moderationChanges = buildModerationChanges(
  oldData,
  newData
);


       // =====================================
   // ОТСЛЕЖИВАНИЕ СНИЖЕНИЯ ЦЕНЫ
   // =====================================

   const nextPrice = Number(price);

   if (
     price === undefined ||
     price === null ||
     price === "" ||
     !Number.isFinite(nextPrice) ||
     nextPrice < 0
   ) {
     return res.status(400).json({
       message: "Укажите корректную цену",
     });
   }

   const currentPrice = Number(listing.price);

   // Цена действительно снизилась
   if (nextPrice < currentPrice) {
     const changedAt = new Date();

     listing.previousPrice = currentPrice;
     listing.priceChangedAt = changedAt;

     listing.priceHistory.push({
       from: currentPrice,
       to: nextPrice,
       changedAt,
     });

     // Храним последние 20 изменений
     listing.priceHistory =
       listing.priceHistory.slice(-20);
   }

   // Цена выросла — убираем активную скидку
   else if (nextPrice > currentPrice) {
     listing.previousPrice = null;
     listing.priceChangedAt = null;
   }

   // =====================================
   // ОБНОВЛЯЕМ ОБЪЯВЛЕНИЕ
   // =====================================

   listing.title = title;
   listing.description = description;
   listing.price = nextPrice;
    listing.region = region;
    listing.city = city;
    listing.category = category;
    listing.condition = condition || "used";
    listing.sellerType = sellerType || "private";

    listing.showPhone = parsedShowPhone;
    listing.allowChat = parsedAllowChat;

    listing.images = finalImages;

    // После изменения — снова на модерацию
    listing.status = "pending";
    listing.isTop = false;
    listing.topUntil = null;
    listing.characteristics = parsedCharacteristics;

    listing.moderationChanges = {
  changedAt: new Date(),
  changes: moderationChanges,
};
    await listing.save();

    await createNotification(
      listing.user,
      "Ваше объявление отправлено на повторную модерацию ⏳",
      "info"
    );

    res.json(listing);

  } catch (error) {
    console.error("UPDATE LISTING ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
};
export const getListingsCount = async (req, res) => {
  try {
    const filter = {
      status: "approved",
    };

    const city = req.query.city;
    const region = req.query.region;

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
      listing.user.toString() !==
      req.user._id.toString()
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
    const userId = req.user?._id;
    const { price } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Необходима авторизация",
      });
    }

    if (
      price === undefined ||
      price === null ||
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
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

    if (listing.user.toString() !== userId.toString()) {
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
    listing.priceHistory.push({
      from: currentPrice,
      to: nextPrice,
      changedAt,
    });

    listing.priceHistory = listing.priceHistory.slice(-20);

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

    // Уведомление продавцу
    await createNotification(
      listing.user,
      "Цена изменена. Ваше объявление отправлено на повторную модерацию ⏳",
      "info"
    );

    // Уведомление администраторам
    const admins = await User.find({
      role: "admin",
      isBlocked: { $ne: true },
    }).select("_id");

    await Promise.all(
      admins.map((admin) =>
        createNotification(
          admin._id,
          `Объявление "${listing.title}" ожидает повторной модерации 📝`,
          "info"
        )
      )
    );

    return res.json({
      message: "Цена изменена. Объявление отправлено на повторную модерацию",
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
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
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
    const city = req.query.city;
    const region = req.query.region;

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
    if (req.query.search?.trim()) {
      filter.title = {
        $regex: escapeRegex(req.query.search.trim()),
        $options: "i",
      };
    }

    // Категория вместе с подкатегориями
    if (req.query.category) {
      const category = await Category.findOne({
        slug: req.query.category,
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

      const categoryIds = await getCategoryTreeIds(category._id);

      filter.category = {
        $in: categoryIds,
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
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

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

    const city = req.query.city;
    const region = req.query.region;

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

    if (req.query.category) {
      const category = await Category.findOne({
        slug: req.query.category,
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
