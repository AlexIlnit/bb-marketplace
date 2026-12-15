import axios from "axios";

const API = axios.create({
  baseURL: "https://api.zeo.by/api",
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

export const getSupportUnreadCount = () =>
  API.get("/chat/support/unread-count");

export const getActiveAdminConversation = () =>
  API.get("/chat/admin-conversation");
// =========================
// Сообщения
// =========================

// Получить сообщения диалога
export const getMessages = (id) =>
  API.get(`/chat/messages/${id}`);

// Отправить сообщение с текстом и/или фотографиями
export const sendMessage = ({
  conversationId,
  text = "",
  receiverId,
  images = [],
}) =>
  API.post("/chat/message", {
    conversationId,
    text,
    receiverId,
    images,
  });

export const closeSupportConversation = (id) =>
  API.post(`/chat/conversation/${id}/close`);

// Оператор запрашивает оценку обращения.
export const requestSupportRating = (id) =>
  API.post(`/chat/conversation/${id}/rating-request`);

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


const guestSupportApi = axios.create({
  baseURL: "https://api.zeo.by/api",
  withCredentials: true,
});

export const createGuestSupportConversation = ({
  visitorId,
  visitorName,
  visitorEmail,
}) =>
  guestSupportApi.post("/chat/guest/conversation", {
    visitorId,
    visitorName,
    visitorEmail,
  });

const guestRequest = (token, method, url, data) =>
  guestSupportApi.request({
    method,
    url,
    data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

export const getGuestSupportMessages = (token) =>
  guestRequest(token, "get", "/chat/guest/messages");

export const sendGuestSupportMessage = (token, text) =>
  guestRequest(token, "post", "/chat/guest/message", { text });

export const closeGuestSupportConversation = (token) =>
  guestRequest(token, "post", "/chat/guest/close");

// Оценить гостевое обращение
export const rateGuestSupportConversation = (
  token,
  rating,
  comment = ""
) =>
  guestRequest(
    token,
    "post",
    "/chat/guest/rating",
    {
      rating,
      comment,
    }
  );

