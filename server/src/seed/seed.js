
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

import { connectDB } from "../config/db.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";
import Category from "../models/Category.js";

const BATCH = "bb-demo-v1";
const DEFAULT_COUNT = 1000;

const cities = [
  ["Минск", "Минская область"],
  ["Брест", "Брестская область"],
  ["Барановичи", "Брестская область"],
  ["Пинск", "Брестская область"],
  ["Гродно", "Гродненская область"],
  ["Лида", "Гродненская область"],
  ["Гомель", "Гомельская область"],
  ["Мозырь", "Гомельская область"],
  ["Витебск", "Витебская область"],
  ["Орша", "Витебская область"],
  ["Могилёв", "Могилёвская область"],
  ["Бобруйск", "Могилёвская область"],
  ["Борисов", "Минская область"],
  ["Молодечно", "Минская область"],
  ["Солигорск", "Минская область"],
];

const sellers = [
  "Александр", "Дмитрий", "Андрей", "Сергей",
  "Максим", "Елена", "Ольга", "Наталья",
  "Ирина", "Виктор", "Павел", "Мария",
  "Анна", "Евгений", "Татьяна", "Роман",
];

const products = [
  {
    group: "electronics",
    titles: [
      "Смартфон Samsung Galaxy", "iPhone в хорошем состоянии",
      "Ноутбук для работы и учёбы", "Игровой компьютер",
      "Монитор Full HD", "Планшет для учёбы",
      "Беспроводные наушники", "Фотоаппарат цифровой",
      "Телевизор Smart TV", "Игровая приставка",
      "Умные часы", "Bluetooth-колонка",
    ],
    min: 40,
    max: 3500,
    condition: ["new", "used"],
    images: [
      "photo-1511707171634-5f897ff02aa9",
      "photo-1496181133206-80ce9b88a853",
      "photo-1516035069371-29a1b244cc32",
      "photo-1593359677879-a4bb92f829d1",
    ],
  },
  {
    group: "auto",
    titles: [
      "Легковой автомобиль в хорошем состоянии",
      "Зимние шины комплект", "Летние шины комплект",
      "Литые диски", "Автомагнитола", "Видеорегистратор",
      "Автомобильный аккумулятор", "Велосипед",
      "Детское автокресло", "Автобагажник",
    ],
    min: 30,
    max: 45000,
    condition: ["new", "used"],
    images: [
      "photo-1492144534655-ae79c964c9d7",
      "photo-1503376780353-7e6692767b70",
      "photo-1485965120184-e220f721d03e",
    ],
  },
  {
    group: "home",
    titles: [
      "Удобный диван для гостиной", "Обеденный стол",
      "Комплект стульев", "Шкаф для одежды",
      "Кровать с матрасом", "Письменный стол",
      "Кресло для отдыха", "Кухонный гарнитур",
      "Журнальный столик", "Комод",
    ],
    min: 25,
    max: 5000,
    condition: ["new", "used"],
    images: [
      "photo-1555041469-a586c61ea9bc",
      "photo-1600607687939-ce8a6c25118c",
    ],
  },
  {
    group: "realty",
    titles: [
      "Однокомнатная квартира", "Двухкомнатная квартира",
      "Дом с участком", "Дача недалеко от города",
      "Комната в квартире", "Квартира после ремонта",
    ],
    min: 10000,
    max: 180000,
    condition: ["used"],
    images: [
      "photo-1600607687939-ce8a6c25118c",
      "photo-1600585154340-be6161a56a0c",
    ],
  },
  {
    group: "clothes",
    titles: [
      "Мужская зимняя куртка", "Женское пальто",
      "Кроссовки повседневные", "Детская одежда комплект",
      "Кожаная сумка", "Платье на каждый день",
      "Спортивный костюм", "Рюкзак городской",
    ],
    min: 15,
    max: 500,
    condition: ["new", "used"],
    images: [
      "photo-1542291026-7eec264c27ff",
      "photo-1529139574466-a303027c1d8b",
    ],
  },
  {
    group: "animals",
    titles: [
      "Корм для домашних животных", "Домик для кошки",
      "Лежанка для собаки", "Клетка для птиц",
      "Аксессуары для животных", "Переноска для кошки",
    ],
    min: 10,
    max: 300,
    condition: ["new", "used"],
    images: [
      "photo-1543852786-1cf6624b9987",
      "photo-1543466835-00a7907e9de1",
    ],
  },
  {
    group: "work",
    titles: [
      "Вакансия менеджера по продажам",
      "Работа помощником бухгалтера",
      "Требуется водитель",
      "Вакансия продавца-консультанта",
      "Работа специалистом поддержки",
    ],
    min: 800,
    max: 4500,
    condition: ["new"],
    images: [
      "photo-1497366754035-f200968a6e72",
      "photo-1521737711867-e3b97375f902",
    ],
  },
  {
    group: "services",
    titles: [
      "Ремонт квартир под ключ", "Услуги электрика",
      "Сантехнические работы", "Ремонт компьютеров",
      "Услуги грузоперевозки", "Уборка помещений",
      "Настройка компьютеров и ноутбуков",
    ],
    min: 20,
    max: 1500,
    condition: ["new"],
    images: [
      "photo-1581578731548-c64695cc6952",
      "photo-1581091226825-a6a2a5aee158",
    ],
  },
  {
    group: "garden",
    titles: [
      "Газонокосилка", "Садовый инструмент",
      "Набор инструментов", "Шуруповёрт",
      "Садовая мебель", "Теплица для дачи",
      "Мотоблок", "Электрическая пила",
    ],
    min: 20,
    max: 2500,
    condition: ["new", "used"],
    images: [
      "photo-1416879595882-3373a0480b5b",
      "photo-1504148455328-c376907d081c",
    ],
  },
  {
    group: "gift",
    titles: [
      "Отдам книги в хорошие руки",
      "Отдам детские вещи",
      "Отдам комнатное растение",
      "Отдам посуду бесплатно",
      "Отдам полезные вещи для дома",
    ],
    min: 0,
    max: 0,
    condition: ["used"],
    images: [
      "photo-1513519245088-0e12902e5a38",
      "photo-1490312278390-ab64016e0aa9",
    ],
  },
];

const descriptions = [
  "Состояние хорошее. Всё исправно, использовалось аккуратно. Можно посмотреть и проверить при встрече.",
  "Продаю в связи с обновлением. Внешний вид и характеристики соответствуют описанию. Возможен разумный торг.",
  "Практичный вариант для повседневного использования. Подробности можно уточнить в сообщениях.",
  "Товар в хорошем состоянии. Хранился бережно, без серьёзных дефектов. Быстрая связь через чат.",
  "Отличный вариант по доступной цене. Готов ответить на вопросы и предоставить дополнительные фотографии.",
  "Объявление демонстрационное. Характеристики и условия сделки приведены для примера.",
];

const random = (array) =>
  array[Math.floor(Math.random() * array.length)];

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const imageUrl = (photoId) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=900&q=80`;

function normalize(value = "") {
  return value
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^a-zа-я0-9-]/gi, "");
}

function getGroupForCategory(category) {
  const value = normalize(`${category.name} ${category.slug}`);

  const rules = [
    ["auto", ["avto", "авто", "машин", "транспорт", "мото"]],
    ["realty", ["nedvizhimost", "недвиж", "квартир", "дом", "участ"]],
    ["electronics", ["elektronika", "электрон", "телефон", "компьют", "техник"]],
    ["work", ["rabota", "работ", "ваканс"]],
    ["animals", ["zhivotnye", "живот", "питом"]],
    ["clothes", ["odezhda", "одежд", "обув", "аксессуар"]],
    ["garden", ["dom-i-sad", "сад", "инструмент", "ремонт"]],
    ["services", ["uslugi", "услуг", "сервис"]],
    ["gift", ["v-dar", "даром", "бесплат"]],
  ];

  for (const [group, keywords] of rules) {
    if (keywords.some((keyword) => value.includes(normalize(keyword)))) {
      return group;
    }
  }

  return "home";
}

async function main() {
  const countArg = process.argv.find((arg) => arg.startsWith("--count="));
  const count = countArg
    ? Math.max(1, Number(countArg.split("=")[1]) || DEFAULT_COUNT)
    : DEFAULT_COUNT;

  await connectDB();

  if (process.argv.includes("--cleanup")) {
  await Listing.deleteMany({
    isDemo: true,
    seedBatch: BATCH,
  });

  const demoUsers = await User.find({
    isDemo: true,
    seedBatch: BATCH,
  }).select("_id");

  const ids = demoUsers.map((user) => user._id);

  // Не удаляем продавца, если у него есть обычные объявления.
  const protectedUsers = await Listing.distinct("user", {
    user: { $in: ids },
    $or: [
      { isDemo: { $ne: true } },
      { seedBatch: { $ne: BATCH } },
    ],
  });

  await User.deleteMany({
    _id: { $in: ids, $nin: protectedUsers },
    isDemo: true,
    seedBatch: BATCH,
  });

  console.log("Демоданные Zeo очищены.");
  return;
}

  const categories = await Category.find().lean();

  if (!categories.length) {
    throw new Error("В MongoDB нет категорий. Сначала создай категории сайта.");
  }

  // Используем конечные категории, чтобы не привязывать объявления
  // к родительским разделам, если у них есть подкатегории.
  const parentIds = new Set(
    categories
      .filter((category) => category.parent)
      .map((category) => String(category.parent))
  );

  const leafCategories = categories.filter(
    (category) => !parentIds.has(String(category._id))
  );

  const usableCategories = leafCategories.length
    ? leafCategories
    : categories;

  const categoryGroups = new Map();

  for (const category of usableCategories) {
    const group = getGroupForCategory(category);

    if (!categoryGroups.has(group)) {
      categoryGroups.set(group, []);
    }

    categoryGroups.get(group).push(category);
  }

  // Сначала удаляем только объявления этого набора.
  await Listing.deleteMany({ isDemo: true, seedBatch: BATCH });

  const password = await bcrypt.hash(randomUUID(), 10);
  const sellerCount = Math.min(Math.max(20, Math.ceil(count / 10)), 100);
  const demoUsers = [];

  for (let i = 0; i < sellerCount; i++) {
    const email = `bb-demo-${BATCH}-${i}@example.invalid`;

    const user = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: random(sellers),
          email,
          password,
          phone: "+375000000000",
          role: "user",
          isDemo: true,
          seedBatch: BATCH,
          acceptedTerms: true,
          emailVerified: false,
          avatar: "",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    demoUsers.push(user);
  }

  const listings = [];

  for (let i = 0; i < count; i++) {
    const product = random(products);
    const matchingCategories = categoryGroups.get(product.group) || usableCategories;
    const category = random(matchingCategories);
    const [city, region] = random(cities);

    const title = `${random(product.titles)}${i % 7 === 0 ? " — отличное предложение" : ""}`;
    const price = randomInt(product.min, product.max);
    const condition = random(product.condition);

    const description = [
      random(descriptions),
      `Город: ${city}.`,
      "Связаться с продавцом можно через чат на сайте.",
    ].join(" ");

    const photo = random(product.images);

    listings.push({
      title,
      description,
      price,
      images: [imageUrl(photo)],
      city,
      region,
      category: category._id,
      status: "approved",
      isTop: false,
      topUntil: null,
      pointsAwarded: false,
      condition,
      sellerType: "private",
      user: random(demoUsers)._id,
      showPhone: false,
      allowChat: true,
      characteristics: {},
      publicationRewardGranted: false,
      isDemo: true,
      seedBatch: BATCH,
    });
  }

  await Listing.insertMany(listings, { ordered: false });

  console.log("------------------------------------");
  console.log("ZEO Demo Seed завершён");
  console.log(`Создано объявлений: ${listings.length}`);
  console.log(`Демонстрационных продавцов: ${demoUsers.length}`);
  console.log(`Категорий в базе: ${usableCategories.length}`);
  console.log(`Набор: ${BATCH}`);
  console.log("------------------------------------");
}

main()
  .catch((error) => {
    console.error("Ошибка генерации объявлений:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
