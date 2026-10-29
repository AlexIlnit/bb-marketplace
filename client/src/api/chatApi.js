import axios from "axios";

const API = axios.create({
  baseURL: "https://api.alexbox.pro/api",
  withCredentials: true,
});

// =========================
// Авторизация
// =========================

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

// =========================
// Диалоги
// =========================

// Создать или получить диалог
export const getOrCreateConversation = (
  userId,
  listingId
) =>
  API.post("/chat/conversation", {
    userId,
    listingId,
  });

// Получить все диалоги
export const getConversations = () =>
  API.get("/chat/conversations");

// Удалить диалог
export const deleteConversation = (id) =>
  API.delete(`/chat/conversation/${id}`);


// =========================
// ПОДДЕРЖКА
// =========================

export const getOrCreateAdminConversation = () =>
  API.post("/chat/admin-conversation");
// =========================
// Сообщения
// =========================

// Получить сообщения диалога
export const getMessages = (id) =>
  API.get(`/chat/messages/${id}`);

// Отправить сообщение
export const sendMessage = ({
  conversationId,
  text,
}) =>
  API.post("/chat/message", {
    conversationId,
    text,
  });

export const closeSupportConversation = (id) =>
  API.post(`/chat/conversation/${id}/close`);

export const rateSupportConversation = (
  id,
  rating,
  comment = ""
) =>
  API.post(
    `/chat/conversation/${id}/rating`,
    {
      rating,
      comment,
    }
  );

  export const markConversationAsRead = (
  conversationId
) =>
  API.patch(
    `/chat/conversation/${conversationId}/read`
  );

  export const getSupportConversations = () =>
  API.get("/chat/support/conversations");

  // Взять обращение поддержки в работу
export const claimSupportConversation = (id) =>
  API.post(`/chat/support/conversations/${id}/claim`);
