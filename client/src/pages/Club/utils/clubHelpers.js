import {
  UsersRound,
  Car,
  Home,
  Smartphone,
  ShoppingBag,
} from "lucide-react";

export const CLUB_CATEGORIES = [
  {
    name: "Все обсуждения",
    value: "all",
    icon: UsersRound,
    color: "text-blue-500",
  },
  {
    name: "Авто",
    value: "auto",
    icon: Car,
    color: "text-cyan-500",
  },
  {
    name: "Недвижимость",
    value: "real-estate",
    icon: Home,
    color: "text-emerald-500",
  },
  {
    name: "Технологии",
    value: "technology",
    icon: Smartphone,
    color: "text-violet-500",
  },
  {
    name: "Покупки",
    value: "shopping",
    icon: ShoppingBag,
    color: "text-amber-500",
  },
];

export const CATEGORY_LABELS = Object.fromEntries(
  CLUB_CATEGORIES.map(({ value, name }) => [value, name])
);

export const MAX_IMAGES = 8;
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const getInitials = (name = "Участник") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export const getAuthorName = (author) => {
  if (!author || typeof author === "string") {
    return "Участник ZEO";
  }

  return author.name || author.username || "Участник ZEO";
};

export const formatDate = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Только что";
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;

  return new Date(date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
};