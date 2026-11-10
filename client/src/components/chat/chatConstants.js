
export const CANCEL_REASONS = {
  changed_mind: "Передумал(а)",
  sold_elsewhere: "Товар уже продан",
  could_not_agree: "Не удалось договориться",
  buyer_not_responding: "Покупатель не отвечает",
  seller_not_responding: "Продавец не отвечает",
  no_longer_needed: "Сделка больше не актуальна",
  other: "Другое",
};

export const DEAL_STATUS = {
  active: {
    label: "Сделка в процессе",
    icon: "clock",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  completed: {
    label: "Сделка завершена",
    icon: "check",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  cancelled: {
    label: "Сделка отменена",
    icon: "x",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export const getId = (value) => {
  if (!value) return null;

  if (typeof value === "object") {
    return value._id?.toString() || value.id?.toString() || null;
  }

  return value.toString();
};

export const isClosedDeal = (deal) =>
  deal?.status === "completed" || deal?.status === "cancelled";

export const isSupportChat = (conversation) =>
  conversation?.isSupportChat === true ||
  conversation?.isAdminChat === true ||
  conversation?.isSupport === true;

export const formatTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatMessageDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
};
