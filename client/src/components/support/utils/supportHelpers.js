export const getId = (value) =>
  String(value?._id || value?.id || value || "");

export const getMessageSenderId = (message) => {
  const sender =
    message?.senderId ||
    message?.sender ||
    message?.authorId ||
    message?.author ||
    message?.userId ||
    message?.user ||
    message?.createdBy;

  return getId(sender);
};

export const getCustomerName = (item) => {
  const customer =
    item?.userId || item?.user || item?.customer || item?.client;

  return (
    (typeof customer === "object" && (
      customer?.name ||
      customer?.username ||
      customer?.fullName ||
      customer?.email
    )) ||
    item?.visitorName ||
    item?.userName ||
    "Клиент"
  );
};

export const getLastMessage = (item) => {
  const last = item?.lastMessage;

  if (typeof last === "string") return last;
  if (last?.text) return last.text;

  return "Откройте обращение, чтобы посмотреть сообщения";
};

export const formatTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Нормализует ответы API истории сообщений. В разных endpoint API
 * возвращает либо массив напрямую, либо объект { messages: [...] }.
 */
export const extractMessages = (response) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.messages)) return data.messages;

  return [];
};
