import { useCallback, useEffect, useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Check,
  Headphones,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";

import {
  getOrCreateAdminConversation,
  getConversations,
  getMessages,
  sendMessage,
  closeSupportConversation,
  rateSupportConversation,
  markConversationAsRead,
  getSupportConversations,
  claimSupportConversation,
  deleteConversation,
  createGuestSupportConversation,
  getGuestSupportMessages,
  sendGuestSupportMessage,
  closeGuestSupportConversation,
  rateGuestSupportConversation,
} from "../../api/chatApi";

import { useAuthStore } from "../../store/authStore";
import { socket } from "../../socket";

const SUPPORT_QUICK_REPLIES = [
  {
    label: "👋 Приветствие",
    text: "Здравствуйте! 👋 Чем могу вам помочь?",
  },
  {
    label: "✅ Решение найдено",
    text: "Мы разобрались с вашим вопросом. Если потребуется дополнительная помощь, напишите нам!",
  },
  {
    label: "❓ Уточнить вопрос",
    text: "Подскажите, пожалуйста, остались ли у вас вопросы?",
  },
  {
    label: "😊 Благодарность",
    text: "Спасибо за обращение в поддержку BB! Рады были помочь 😊",
  },
  {
    label: "⭐ Попросить оценку",
    text: "Если ваш вопрос решён, пожалуйста, оцените качество нашей поддержки. Ваш отзыв поможет нам стать лучше ⭐",
  },
  {
    label: "👋 Завершить общение",
    text: "Спасибо, что обратились в поддержку BB! Хорошего дня и приятных покупок! 👋",
    action: "close",
  },
];

const QUICK_START_TOPICS = [
  {
    label: "🔐 Не могу войти",
    text: "Здравствуйте! Не могу войти в свой аккаунт.",
  },
  {
    label: "📦 Объявление",
    text: "Здравствуйте! У меня проблема с объявлением.",
  },
  {
    label: "🔔 Уведомления",
    text: "Здравствуйте! У меня не приходят уведомления.",
  },
  {
    label: "💳 Оплата",
    text: "Здравствуйте! У меня вопрос по оплате.",
  },
  {
    label: "💬 Другой вопрос",
    text: "Здравствуйте! Мне нужна помощь по другому вопросу.",
  },
];

const RATING_OPTIONS = [
  { value: 1, emoji: "😡", label: "Ужасно" },
  { value: 2, emoji: "😕", label: "Плохо" },
  { value: 3, emoji: "😐", label: "Нормально" },
  { value: 4, emoji: "😊", label: "Хорошо" },
  { value: 5, emoji: "🤩", label: "Отлично" },
];

const CLOSING_TAGS = [
  "Вопрос решён",
  "Не нашёл нужную функцию",
  "Техническая проблема",
  "Долго ждал ответ",
  "Другое",
];

const getId = (value) =>
  String(value?._id || value?.id || value || "");

const getMessageSenderId = (message) =>
  getId(message?.senderId?._id || message?.senderId);

const getCustomerName = (item) => {
  const customer =
    item?.userId || item?.user || item?.customer || item?.client;

  if (typeof customer === "string") return "Клиент";

  return (
    customer?.name ||
    customer?.username ||
    customer?.fullName ||
    customer?.email ||
    item?.visitorName ||
    item?.userName ||
    "Клиент"
  );
};


const getLastMessage = (item) => {
  const last = item?.lastMessage;

  if (typeof last === "string") return last;
  if (last?.text) return last.text;

  return "Откройте обращение, чтобы посмотреть сообщения";
};

const formatTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function SupportWidget() {
  const { user } = useAuthStore();

  const isSupportStaff =
    user?.role === "admin" || user?.isSupport === true;

  const [open, setOpen] = useState(false);

  const [visitorName, setVisitorName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState("");

  const [conversation, setConversation] = useState(null);
  const [selectedSupportConversation, setSelectedSupportConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const [supportConversations, setSupportConversations] = useState([]);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);
  const [ratingSending, setRatingSending] = useState(false);

  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [selectedRating, setSelectedRating] = useState(null);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingSent, setRatingSent] = useState(false);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [selectedClosingTag, setSelectedClosingTag] = useState("");
  const [deletingConversationId, setDeletingConversationId] = useState("");

  const activeConversation = isSupportStaff
    ? selectedSupportConversation
    : conversation;

  const currentUserId = getId(user);

const claimedById = getId(
  selectedSupportConversation?.supportClaimedBy
);

const isClaimedByMe =
  Boolean(selectedSupportConversation?._id) &&
  claimedById === currentUserId;

const isClaimedByOther =
  Boolean(claimedById) &&
  claimedById !== currentUserId;

const canReplyToSelected =
  isSupportStaff &&
  selectedSupportConversation?.status === "active" &&
  isClaimedByMe;

  const isClosed = activeConversation?.status === "closed";

  
const [guestId, setGuestId] = useState("");
const [visitorEmail, setVisitorEmail] = useState("");
const [emailInput, setEmailInput] = useState("");
const [guestToken, setGuestToken] = useState(
  () => localStorage.getItem("bb-support-guest-token") || ""
);

useEffect(() => {
  if (user?._id) return;

  let id = localStorage.getItem("bb-support-guest-id");

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("bb-support-guest-id", id);
  }

  setGuestId(id);

  const savedName = localStorage.getItem("bb-support-guest-name") || "";
  const savedEmail = localStorage.getItem("bb-support-guest-email") || "";

  setVisitorName(savedName);
  setNameInput(savedName);
  setVisitorEmail(savedEmail);
  setEmailInput(savedEmail);
}, [user?._id]);

  // Имя клиента сохраняется в браузере.
  useEffect(() => {
    if (!user?._id || isSupportStaff) return;

    try {
      const savedName = localStorage.getItem(
        `bb-support-name-${user._id}`
      );

      setVisitorName(savedName || "");
      setNameInput(savedName || "");
    } catch (error) {
      console.error("Ошибка загрузки имени:", error);
    }
  }, [user?._id, isSupportStaff]);

 const handleSaveName = (e) => {
  e.preventDefault();

  const name = nameInput.trim().replace(/\s+/g, " ");
  const email = emailInput.trim().toLowerCase();

  if (name.length < 2 || name.length > 50) {
    setNameError("Введите имя от 2 до 50 символов.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setNameError("Введите корректный email.");
    return;
  }

  if (!user?._id && !guestId) {
    setNameError("Не удалось определить посетителя. Обновите страницу.");
    return;
  }

  try {
    if (user?._id) {
      localStorage.setItem(`bb-support-name-${user._id}`, name);
    } else {
      localStorage.setItem("bb-support-guest-name", name);
      localStorage.setItem("bb-support-guest-email", email);
    }

    setVisitorName(name);
    setNameInput(name);
    setVisitorEmail(email);
    setEmailInput(email);
    setNameError("");
  } catch (error) {
    console.error("Ошибка сохранения данных клиента:", error);
    setNameError("Не удалось сохранить данные. Попробуйте ещё раз.");
  }
};

  // Непрочитанные сообщения клиента.
  const loadSupportUnreadCount = useCallback(async () => {
    if (!user?._id || isSupportStaff) {
      setUnreadSupportCount(0);
      return;
    }

    try {
      const response = await getConversations();
      const items = Array.isArray(response.data) ? response.data : [];

      const count = items
        .filter((item) => item.isSupportChat === true)
        .reduce(
          (total, item) => total + Number(item.unreadCount || 0),
          0
        );

      setUnreadSupportCount(count);
    } catch (error) {
      console.error("Ошибка загрузки непрочитанных сообщений:", error);
    }
  }, [user?._id, isSupportStaff]);

  // Восстановление гостевого обращения, если старое было удалено
  // или токен больше не соответствует существующей записи.
  const recoverGuestConversation = useCallback(async () => {
    const visitorId =
      localStorage.getItem("bb-support-guest-id") || guestId;

    const name =
      localStorage.getItem("bb-support-guest-name") || visitorName;

    const email =
      localStorage.getItem("bb-support-guest-email") || visitorEmail;

    if (!visitorId || !name || !email) {
      localStorage.removeItem("bb-support-guest-token");
      localStorage.removeItem("bb-support-guest-conversation");

      setGuestToken("");
      setConversation(null);
      setMessages([]);
      return null;
    }

    const response = await createGuestSupportConversation({
      visitorId,
      visitorName: name,
      visitorEmail: email,
    });

    const data = response.data;
    const newConversation = data?.conversation;
    const newToken = data?.token;

    if (!newConversation?._id || !newToken) {
      throw new Error("Сервер не вернул новое гостевое обращение.");
    }

    localStorage.setItem("bb-support-guest-token", newToken);
    localStorage.setItem(
      "bb-support-guest-conversation",
      JSON.stringify(newConversation)
    );

    setGuestToken(newToken);
    setConversation(newConversation);
    setMessages([]);
    setSelectedRating(newConversation.supportRating || null);
    setRatingSent(Boolean(newConversation.supportRating));

    return {
      conversation: newConversation,
      token: newToken,
    };
  }, [guestId, visitorName, visitorEmail]);

  // Загрузка диалога клиента.
   // Загрузка диалога клиента.
  const loadConversation = useCallback(async () => {
    if (isSupportStaff) return;

    try {
      setLoading(true);

      // =========================
      // ГОСТЬ
      // =========================
      if (!user?._id) {
        let token =
          localStorage.getItem("bb-support-guest-token") ||
          guestToken;

        const savedConversation = localStorage.getItem(
          "bb-support-guest-conversation"
        );

        if (!token || !savedConversation) {
          setMessages([]);
          return;
        }

        let guestConversation = JSON.parse(savedConversation);

        setGuestToken(token);
        setConversation(guestConversation);
        setSelectedRating(guestConversation.supportRating || null);
        setRatingComment(guestConversation.supportRatingComment || "");
        setRatingSent(
  Boolean(
    guestConversation.supportRatedAt ||
    guestConversation.supportRating
  )
);

        if (guestConversation.status === "closed") {
          setMessages([]);
          return;
        }

        let response;

        try {
          response = await getGuestSupportMessages(token);
        } catch (error) {
          // Восстанавливаем сессию только при 404.
          // Ошибки сети и сервера не должны создавать новые обращения.
          if (error?.response?.status !== 404) {
            throw error;
          }

          const recovered = await recoverGuestConversation();

          if (!recovered) return;

          token = recovered.token;
          guestConversation = recovered.conversation;

          response = await getGuestSupportMessages(token);
        }

        const data = response.data || {};

        setMessages(
          Array.isArray(data.messages) ? data.messages : []
        );

        if (data.conversation) {
          const updatedConversation = {
            ...guestConversation,
            ...data.conversation,
          };

          setConversation(updatedConversation);

          localStorage.setItem(
            "bb-support-guest-conversation",
            JSON.stringify(updatedConversation)
          );

          setSelectedRating(
            updatedConversation.supportRating || null
          );

          setRatingComment(
            updatedConversation.supportRatingComment || ""
          );

          setRatingSent(
  Boolean(
    updatedConversation.supportRatedAt ||
    updatedConversation.supportRating
  )
);
        }

        return;
      }

// =========================
// АВТОРИЗОВАННЫЙ КЛИЕНТ
// =========================

// Ищем уже существующее обращение, но не создаём новое.
const response = await getConversations();
const items = Array.isArray(response.data) ? response.data : [];

const conv = items.find(
  (item) =>
    item.isSupportChat === true &&
    item.status !== "closed"
);

if (!conv?._id) {
  setConversation(null);
  setMessages([]);
  setSelectedRating(null);
  setRatingComment("");
  setRatingSent(false);
  return;
}

setConversation(conv);
setSelectedRating(conv.supportRating || null);
setRatingComment(conv.supportRatingComment || "");
setRatingSent(
  Boolean(conv.supportRatedAt || conv.supportRating)
);

const messagesResponse = await getMessages(conv._id);

setMessages(
  Array.isArray(messagesResponse.data)
    ? messagesResponse.data
    : []
);

await markConversationAsRead(conv._id);
setUnreadSupportCount(0);
    } catch (error) {
      console.error("Ошибка загрузки поддержки:", error);
    } finally {
      setLoading(false);
    }
  }, [
    user?._id,
    isSupportStaff,
    guestToken,
    recoverGuestConversation,
    loadSupportUnreadCount,
  ]);
  useEffect(() => {
  if (!open || isSupportStaff) return;

  loadConversation();
}, [open, isSupportStaff, loadConversation]);

  // Загрузка обращений оператора.
  const loadOperatorConversations = useCallback(async () => {
    if (!user?._id || !isSupportStaff) return;

    try {
      const response = await getSupportConversations();
      const items = Array.isArray(response.data) ? response.data : [];

      setSupportConversations(items);

      setSelectedSupportConversation((current) => {
        if (!current?._id) return current;

        return (
          items.find(
            (item) => getId(item) === getId(current)
          ) || current
        );
      });
    } catch (error) {
      console.error("Ошибка загрузки обращений поддержки:", error);
    }
  }, [user?._id, isSupportStaff]);

  useEffect(() => {
    if (!open || !isSupportStaff) return;

    loadOperatorConversations();
  }, [open, isSupportStaff, loadOperatorConversations]);


 const handleDeleteSupportConversation = async (item) => {
  const conversationId = item?._id;

  if (!conversationId || deletingConversationId) return;

  // Удалять обращения может только администратор
  if (user?.role !== "admin") {
    alert("Удалять обращения может только администратор.");
    return;
  }

  // Открытый диалог удалить нельзя
  if (item.status !== "closed") {
    alert("Сначала завершите диалог.");
    return;
  }

  if (!window.confirm("Удалить обращение и историю переписки?")) {
    return;
  }

  setDeletingConversationId(conversationId);

  try {
    await deleteConversation(conversationId);

    // Удаляем обращение из списка
    setSupportConversations((prev) =>
      prev.filter(
        (conversation) =>
          String(conversation._id) !== String(conversationId)
      )
    );

    // Если удалили открытый в окне диалог — очищаем переписку
    if (
      String(selectedSupportConversation?._id) ===
      String(conversationId)
    ) {
      setSelectedSupportConversation(null);
      setMessages([]);
    }
  } catch (error) {
    console.error("Ошибка удаления обращения:", error);

    alert(
      error?.response?.data?.message ||
        "Не удалось удалить обращение."
    );
  } finally {
    setDeletingConversationId(null);
  }
};
  // Открытие обращения оператора.
  const handleSelectSupportConversation = useCallback(
    async (item) => {
      if (!item?._id) return;

      try {
        setLoading(true);
        setSelectedSupportConversation(item);
        setConversation(item);
        setMessages([]);
        setText("");

        const response = await getMessages(item._id);

        const data = response.data || {};

setMessages(
  Array.isArray(data.messages) ? data.messages : []
);

if (data.conversation) {
  setConversation((prev) => ({
    ...prev,
    ...data.conversation,
  }));

  localStorage.setItem(
    "bb-support-guest-conversation",
    JSON.stringify({
      ...JSON.parse(
        localStorage.getItem("bb-support-guest-conversation") || "{}"
      ),
      ...data.conversation,
    })
  );
}

        await markConversationAsRead(item._id);
        await loadOperatorConversations();
      } catch (error) {
        console.error("Ошибка открытия обращения:", error);

        alert(
          error?.response?.data?.message ||
            "Не удалось открыть обращение."
        );
      } finally {
        setLoading(false);
      }
    },
    [loadOperatorConversations]
  );

  const handleClaimSupportConversation = useCallback(
  async (item) => {
    if (!item?._id || loading || sending) return;

    if (item.status === "closed") {
      alert("Это обращение уже завершено.");
      return;
    }

    try {
      setLoading(true);

      const response = await claimSupportConversation(item._id);
      const claimedConversation = response.data?.conversation;

      if (!claimedConversation) {
        throw new Error("Сервер не вернул закреплённое обращение.");
      }

      setSelectedSupportConversation(claimedConversation);
      setConversation(claimedConversation);

      setSupportConversations((previous) =>
        previous.map((entry) =>
          getId(entry) === getId(claimedConversation)
            ? { ...entry, ...claimedConversation }
            : entry
        )
      );

      const messagesResponse = await getMessages(item._id);

      setMessages(
        Array.isArray(messagesResponse.data)
          ? messagesResponse.data
          : []
      );

      await markConversationAsRead(item._id);

      await loadOperatorConversations();
    } catch (error) {
      console.error("Ошибка закрепления обращения:", error);

      const status = error?.response?.status;
      const code = error?.response?.data?.code;

      if (status === 409 || code === "SUPPORT_ALREADY_CLAIMED") {
        alert("Это обращение уже взял другой оператор.");
      } else {
        alert(
          error?.response?.data?.message ||
            error.message ||
            "Не удалось взять обращение в работу."
        );
      }

      await loadOperatorConversations();
    } finally {
      setLoading(false);
    }
  },
  [loading, sending, loadOperatorConversations]
);



const handleQuickReply = async (reply) => {
  if (reply.action !== "close") {
    await handleSend(null, reply.text);
    return;
  }

  const target = selectedSupportConversation;

  if (!target?._id || sending || loading || closing) return;

  if (target.status === "closed") {
    alert("Это обращение уже завершено.");
    return;
  }

  if (!isClaimedByMe) {
    alert("Сначала возьмите обращение в работу.");
    return;
  }

  try {
    setSending(true);

    // Пытаемся отправить заключительное сообщение.
    // Если отправка не удалась, всё равно закрываем обращение.
    try {
      const response = await sendMessage({
        conversationId: target._id,
        text: reply.text,
      });

      if (response.data?._id) {
        setMessages((previous) => {
          if (
            previous.some(
              (message) => getId(message) === getId(response.data)
            )
          ) {
            return previous;
          }

          return [...previous, response.data];
        });
      }
    } catch (messageError) {
      console.error(
        "Не удалось отправить заключительное сообщение:",
        messageError
      );
    }

    // Закрываем обращение независимо от результата отправки сообщения.
    setClosing(true);

    const closeResponse = await closeSupportConversation(target._id);

    const closedConversation = {
      ...target,
      ...(closeResponse.data?.conversation || closeResponse.data || {}),
      status: "closed",
    };

    setSelectedSupportConversation(closedConversation);
    setConversation(closedConversation);

    setSupportConversations((previous) =>
      previous.map((item) =>
        getId(item) === getId(target)
          ? { ...item, ...closedConversation }
          : item
      )
    );

    setText("");
    setShowCloseConfirm(false);

    await loadOperatorConversations();
  } catch (error) {
    console.error("Ошибка завершения обращения:", error);

    alert(
      error?.response?.data?.message ||
        "Не удалось завершить обращение."
    );
  } finally {
    setSending(false);
    setClosing(false);
  }
};

  // Общая отправка сообщения в выбранный диалог.
  // preparedText используется для кнопок быстрых ответов.
  const handleSend = async (e, preparedText) => {
  e?.preventDefault();

  const value = (
    typeof preparedText === "string" ? preparedText : text
  ).trim();

  if (!value || sending || loading) return;

  let target = isSupportStaff
    ? selectedSupportConversation
    : conversation;

  if (isSupportStaff) {
    if (!target?._id || target.status === "closed") return;

    const ownerId = getId(target.supportClaimedBy);

    if (!ownerId) {
      alert("Сначала нажмите «Ответить», чтобы взять обращение в работу.");
      return;
    }

    if (ownerId !== getId(user)) {
      alert("Это обращение уже закреплено за другим оператором.");
      await loadOperatorConversations();
      return;
    }
  }

  let currentGuestToken =
    localStorage.getItem("bb-support-guest-token") || guestToken;

  try {
    setSending(true);

    // Создаём обращение только при первой отправке сообщения.
    if (!isSupportStaff && !target?._id) {
      if (!user?._id) {
        const name =
          localStorage.getItem("bb-support-guest-name") ||
          visitorName;

        const email =
          localStorage.getItem("bb-support-guest-email") ||
          visitorEmail;

        if (!name || !email || !guestId) {
          alert("Сначала укажите имя и email.");
          return;
        }

        const response = await createGuestSupportConversation({
          visitorId: guestId,
          visitorName: name,
          visitorEmail: email,
        });

        const data = response.data || {};
        target = data.conversation;
        currentGuestToken = data.token;

        if (!target?._id || !currentGuestToken) {
          throw new Error("Сервер не вернул данные обращения.");
        }

        localStorage.setItem(
          "bb-support-guest-token",
          currentGuestToken
        );

        localStorage.setItem(
          "bb-support-guest-conversation",
          JSON.stringify(target)
        );

        setGuestToken(currentGuestToken);
      } else {
        const response = await getOrCreateAdminConversation();
        target = response.data?.conversation || response.data;

        if (!target?._id) {
          throw new Error("Не удалось создать обращение поддержки.");
        }
      }

      setConversation(target);
    }

    if (!target?._id || target.status === "closed") return;

    let messageToSend = value;

    if (
      user?._id &&
      !isSupportStaff &&
      messages.length === 0 &&
      visitorName
    ) {
      messageToSend = `Меня зовут ${visitorName}.\n\n${value}`;
    }

    const response = !user?._id
      ? await sendGuestSupportMessage(
          currentGuestToken,
          messageToSend
        )
      : await sendMessage({
          conversationId: target._id,
          text: messageToSend,
        });

    const newMessage = response.data;

    if (newMessage?._id) {
      setMessages((previous) => {
        if (
          previous.some(
            (item) => getId(item) === getId(newMessage)
          )
        ) {
          return previous;
        }

        return [...previous, newMessage];
      });
    }

    setText("");

    if (isSupportStaff) {
      await loadOperatorConversations();
    }
  } catch (error) {
    console.error("Ошибка отправки сообщения:", error);

    alert(
      error?.response?.data?.message ||
        error.message ||
        "Не удалось отправить сообщение. Попробуйте ещё раз."
    );
  } finally {
    setSending(false);
  }
};

  // Быстрые темы для клиента.
  const handleQuickStart = (messageText) => {
    handleSend(null, messageText);
  };

  // Периодическое обновление гостевого чата.
  useEffect(() => {
    if (
      !open ||
      user?._id ||
      isSupportStaff ||
      !guestToken ||
      !conversation?._id ||
      conversation.status === "closed"
    ) {
      return;
    }

    const refreshGuestMessages = async () => {
      try {
        const response = await getGuestSupportMessages(guestToken);
        const data = response.data || {};

        setMessages(
          Array.isArray(data.messages) ? data.messages : []
        );

        if (data.conversation) {
          setConversation((previous) => ({
            ...previous,
            ...data.conversation,
          }));

          localStorage.setItem(
            "bb-support-guest-conversation",
            JSON.stringify({
              ...conversation,
              ...data.conversation,
            })
          );
        }
      } catch (error) {
        if (error?.response?.status === 404) {
          try {
            await recoverGuestConversation();
          } catch (recoveryError) {
            console.error(
              "Не удалось восстановить гостевое обращение:",
              recoveryError
            );
          }

          return;
        }

        console.error(
          "Ошибка обновления гостевого чата:",
          error
        );
      }
    };

    const interval = setInterval(refreshGuestMessages, 4000);

    return () => clearInterval(interval);
  }, [
    open,
    user?._id,
    isSupportStaff,
    guestToken,
    conversation?._id,
    conversation?.status,
    recoverGuestConversation,
  ]);

  // Socket.IO: получение сообщений и закрытие обращений.
  useEffect(() => {
    if (!socket || !user?._id) return;

    
const handleNewMessage = async (message) => {
  if (!message?.conversationId) return;

  const incomingConversationId = getId(message.conversationId);
  const senderId = getMessageSenderId(message);
  const currentUserId = getId(user);
  const current = isSupportStaff
    ? selectedSupportConversation
    : conversation;

  const currentId = current?._id ? getId(current) : "";
  const isIncoming = senderId !== currentUserId;
  const isCurrentConversation =
    open && currentId === incomingConversationId;

  if (isSupportStaff) {
    // Обновляем последнее сообщение и индикатор немедленно,
    // даже если виджет поддержки закрыт.
    if (isIncoming && !isCurrentConversation) {
      setSupportConversations((previous) =>
        previous.map((item) =>
          getId(item) === incomingConversationId
            ? {
                ...item,
                lastMessage: message,
                unreadCount: Number(item.unreadCount || 0) + 1,
              }
            : item
        )
      );
    }

    // Синхронизируем данные с сервером.
    loadOperatorConversations();
  }

  if (isCurrentConversation) {
    setMessages((previous) => {
      if (previous.some((item) => getId(item) === getId(message))) {
        return previous;
      }

      return [...previous, message];
    });

    if (isIncoming) {
      try {
        await markConversationAsRead(incomingConversationId);
      } catch (error) {
        console.error("Ошибка отметки сообщения прочитанным:", error);
      }
    }

    if (!isSupportStaff) {
      setUnreadSupportCount(0);
    }

    return;
  }

  if (!isSupportStaff && isIncoming) {
    loadSupportUnreadCount();
  }
};


    const handleConversationClosed = (payload) => {
      const closedId = getId(payload?.conversationId);

      if (!closedId) return;

      setSupportConversations((previous) =>
        previous.map((item) =>
          getId(item) === closedId
            ? { ...item, status: "closed" }
            : item
        )
      );

      setSelectedSupportConversation((previous) =>
        previous && getId(previous) === closedId
          ? { ...previous, status: "closed" }
          : previous
      );

      setConversation((previous) =>
        previous && getId(previous) === closedId
          ? { ...previous, status: "closed" }
          : previous
      );

      if (
  getId(
    isSupportStaff
      ? selectedSupportConversation
      : conversation
  ) === closedId
) {
  setMessages([]);
  setShowCloseConfirm(false);
  setShowRatingForm(false);
}

      if (isSupportStaff) {
        loadOperatorConversations();
      } else {
        loadSupportUnreadCount();
      }
    };

    const handleSupportConversationClaimed = (payload) => {
  const claimedId = getId(payload?.conversationId);

  if (!claimedId) return;

  const claimedBy = payload?.claimedBy || null;

  setSupportConversations((previous) =>
    previous.map((item) =>
      getId(item) === claimedId
        ? {
            ...item,
            supportClaimedBy: claimedBy,
          }
        : item
    )
  );

  setSelectedSupportConversation((previous) =>
    previous && getId(previous) === claimedId
      ? {
          ...previous,
          supportClaimedBy: claimedBy,
        }
      : previous
  );

  setConversation((previous) =>
    previous && getId(previous) === claimedId
      ? {
          ...previous,
          supportClaimedBy: claimedBy,
        }
      : previous
  );

  if (isSupportStaff) {
    loadOperatorConversations();
  }
};

    const handleConversationDeleted = ({ conversationId }) => {
  const deletedId = getId(conversationId);

  if (!deletedId) return;

  // Удаляем обращение из списка оператора.
  setSupportConversations((previous) =>
    previous.filter((item) => getId(item) !== deletedId)
  );

  // Закрываем окно удалённого обращения и очищаем сообщения.
  setSelectedSupportConversation((previous) => {
    if (previous && getId(previous) === deletedId) {
      setMessages([]);
      return null;
    }

    return previous;
  });

  setConversation((previous) =>
    previous && getId(previous) === deletedId
      ? null
      : previous
  );

  setMessages((previous) => {
    const currentId = getId(selectedSupportConversation);
    return currentId === deletedId ? [] : previous;
  });
};

    socket.on("supportConversationClaimed", handleSupportConversationClaimed);
    socket.on("newMessage", handleNewMessage);
    socket.on("supportConversationClosed", handleConversationClosed);
    socket.on("conversationDeleted", handleConversationDeleted);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("supportConversationClosed", handleConversationClosed);
      socket.off("supportConversationClaimed", handleSupportConversationClaimed);
      socket.off("conversationDeleted", handleConversationDeleted);
    };
  }, [
    user?._id,
    isSupportStaff,
    open,
    conversation?._id,
    selectedSupportConversation?._id,
    loadOperatorConversations,
    loadSupportUnreadCount,
  ]);

 // Завершение разговора клиентом.
const handleCloseConversation = async () => {
  if (!conversation?._id || closing) return;

  if (conversation.status !== "active" || messages.length === 0) {
    setShowCloseConfirm(false);
    return;
  }

  try {
    setClosing(true);

    const response = !user?._id
      ? await closeGuestSupportConversation(
          localStorage.getItem("bb-support-guest-token") || guestToken
        )
      : await closeSupportConversation(conversation._id);

    const closedConversation = {
      ...conversation,
      ...(response.data?.conversation || response.data || {}),
      status: "closed",
    };

    setConversation(closedConversation);
    setMessages([]);
    setShowCloseConfirm(false);
    setSelectedClosingTag("");
    setUnreadSupportCount(0);
    setShowRatingForm(false);

    if (!user?._id) {
      localStorage.setItem(
        "bb-support-guest-conversation",
        JSON.stringify(closedConversation)
      );
    }
  } catch (error) {
    console.error("Ошибка завершения разговора:", error);

    alert(
      error?.response?.data?.message ||
        "Не удалось завершить разговор."
    );
  } finally {
    setClosing(false);
  }
};

  // Оценка поддержки.
  // Оценка поддержки.
const handleRating = async () => {
  if (
    !conversation?._id ||
    !selectedRating ||
    ratingSending ||
    ratingSent
  ) {
    return;
  }

  try {
    setRatingSending(true);

    const comment = ratingComment.trim();
    let response;

    if (!user?._id) {
      const token =
        localStorage.getItem("bb-support-guest-token") ||
        guestToken;

      if (!token) {
        alert(
          "Не удалось восстановить гостевой доступ. Обновите страницу."
        );
        return;
      }

      response = await rateGuestSupportConversation(
        token,
        selectedRating,
        comment
      );
    } else {
      response = await rateSupportConversation(
        conversation._id,
        selectedRating,
        comment
      );
    }

    const updatedConversation = {
      ...conversation,
      supportRating: selectedRating,
      supportRatingComment: comment,
      supportRatedAt:
        response?.data?.conversation?.supportRatedAt ||
        new Date().toISOString(),
    };

    setConversation(updatedConversation);
    setSelectedRating(selectedRating);
    setRatingSent(true);
    setShowRatingForm(false);

    // Сохраняем оценку для гостя после перезагрузки страницы.
    if (!user?._id) {
      localStorage.setItem(
        "bb-support-guest-conversation",
        JSON.stringify(updatedConversation)
      );
    }
  } catch (error) {
    console.error("Ошибка отправки оценки:", error);

    alert(
      error?.response?.data?.message ||
        "Не удалось отправить отзыв."
    );
  } finally {
    setRatingSending(false);
  }
};

 // Создание нового обращения клиента.
const handleNewConversation = () => {
  setMessages([]);
  setText("");
  setConversation(null);

  setSelectedClosingTag("");
  setSelectedRating(null);
  setRatingComment("");
  setRatingSent(false);
  setShowRatingForm(false);
  setShowCloseConfirm(false);
  setNameError("");

  if (!user?._id) {
    localStorage.removeItem("bb-support-guest-token");
    localStorage.removeItem("bb-support-guest-conversation");
    setGuestToken("");
  }
};

  const handleRefreshOperatorInbox = async () => {
    if (loading) return;

    try {
      setLoading(true);
      await loadOperatorConversations();
    } finally {
      setLoading(false);
    }
  };

  // if (!user) return null;

  // =====================================================
  // ОПЕРАТОРСКИЙ ВИДЖЕТ
  // =====================================================

  if (isSupportStaff) {
    const selected = selectedSupportConversation;

    return (
      <>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Открыть операторскую поддержку"
            className="fixed bottom-5 right-5 z-9999 flex h-14 w-14 items-center justify-center rounded-2xl   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 text-white shadow-xl transition hover:-translate-y-1"
          >
            <Headphones size={25} />

            {supportConversations.some(
              (item) => Number(item.unreadCount || 0) > 0
            ) && (
              <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-red-500" />
            )}
          </button>
        )}

        {open && (
          <section className="fixed inset-x-2 bottom-2 top-2 z-9999 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-auto sm:h-[min(760px,calc(100dvh-32px))] sm:w-[min(900px,calc(100vw-32px))]">
            <header className="flex items-center justify-between gap-3 bg-linear-to-r from-[#101d3b] to-[#1764d8] px-4 py-4 text-white sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Headphones size={24} />
                </div>

                <div>
                  <h2 className="font-bold">Центр поддержки</h2>
                  <p className="text-xs text-blue-100">
                    Режим оператора · BB
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefreshOperatorInbox}
                  disabled={loading}
                  aria-label="Обновить обращения"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition hover:bg-white/20 disabled:opacity-50"
                >
                  <RefreshCw
                    size={17}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Закрыть операторскую панель"
                  className="flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-white/15"
                >
                  <X size={21} />
                </button>
              </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
              <aside className="flex max-h-[38%] min-h-0 flex-col border-b border-slate-200 bg-slate-50 md:max-h-none md:w-75 md:shrink-0 md:border-b-0 md:border-r">
                <div className="border-b border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">
                      Обращения
                    </h3>

                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                      {supportConversations.length}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Выберите клиента для переписки
                  </p>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto">
                  {supportConversations.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <MessageCircle
                        size={30}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        Обращений пока нет
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Новые сообщения клиентов появятся здесь.
                      </p>
                    </div>
                  ) : (
                    supportConversations.map((item) => {
                      const active = getId(selected) === getId(item);
const unread = Number(item.unreadCount || 0);

const itemClaimedById = getId(item.supportClaimedBy);

const itemClaimedByMe =
  Boolean(itemClaimedById) &&
  itemClaimedById === getId(user);

const itemClaimedByOther =
  Boolean(itemClaimedById) &&
  itemClaimedById !== getId(user);

                      
return (
  <div
    key={item._id}
    className={`flex items-stretch gap-1 border-b border-slate-100 px-2 ${
      active ? "bg-blue-50" : "bg-white"
    }`}
  >
    <button
      type="button"
      onClick={() => handleSelectSupportConversation(item)}
      className="flex min-w-0 flex-1 items-start gap-3 px-2 py-3.5 text-left transition hover:bg-slate-50"
    >
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#101d3b] to-[#1764d8] text-sm font-bold text-white">
        {getCustomerName(item).trim().charAt(0).toUpperCase() || "К"}

        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-bold text-slate-900">
            {getCustomerName(item)}
          </span>

          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              item.status === "closed"
                ? "bg-slate-100 text-slate-500"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {item.status === "closed" ? "Закрыто" : "Активно"}
          </span>
        </div>

        <p className="mt-1 truncate text-xs text-slate-500">
          {getLastMessage(item)}
        </p>

        {item.status !== "closed" && (
          <p
            className={`mt-1 text-[11px] font-semibold ${
              itemClaimedByMe
                ? "text-emerald-700"
                : itemClaimedByOther
                  ? "text-amber-700"
                  : "text-blue-600"
            }`}
          >
            {itemClaimedByMe
              ? "Вы отвечаете"
              : itemClaimedByOther
                ? `Оператор: ${
                    item.supportClaimedBy?.name || "уже назначен"
                  }`
                : "Ожидает оператора"}
          </p>
        )}
      </div>
    </button>

    <button
      type="button"
      onClick={() => handleDeleteSupportConversation(item)}
      disabled={Boolean(deletingConversationId)}
      aria-label={`Удалить обращение: ${getCustomerName(item)}`}
      title="Удалить обращение"
      className="my-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {deletingConversationId === getId(item) ? (
        <RefreshCw size={17} className="animate-spin" />
      ) : (
        <Trash2 size={17} />
      )}
    </button>
  </div>
);

                    })
                  )}
                </div>
              </aside>

              <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-slate-50">
                {!selected ? (
                  <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                    <MessageCircle size={38} className="text-blue-500" />
                    <h3 className="mt-4 text-lg font-bold text-slate-900">
                      Рабочее место оператора
                    </h3>
                    <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                      Выберите обращение слева, чтобы прочитать сообщения
                      и ответить клиенту.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-900">
                          {getCustomerName(selected)}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Обращение #{String(selected._id).slice(-6)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          selected.status === "closed"
                            ? "bg-slate-100 text-slate-500"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {selected.status === "closed"
                          ? "Завершено"
                          : "В работе"}
                      </span>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-5">
                      {loading ? (
                        <div className="flex h-full items-center justify-center">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                        </div>
                      ) : messages.length === 0 ? (
                        <div className="py-10 text-center text-sm text-slate-400">
                          В этом обращении пока нет сообщений.
                        </div>
                      ) : (
                        messages.map((message) => {
                          const own =
                            getMessageSenderId(message) === getId(user);

                          return (
                            <div
                              key={message._id}
                              className={`flex ${
                                own ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-5 sm:max-w-[78%] ${
                                  own
                                    ? "rounded-br-md bg-[#1764d8] text-white"
                                    : "rounded-bl-md border border-slate-100 bg-white text-slate-800 shadow-sm"
                                }`}
                              >
                                <p className="whitespace-pre-wrap wrap-break-word">
                                  {message.text}
                                </p>

                                <p
                                  className={`mt-1.5 text-right text-[10px] ${
                                    own ? "text-blue-100" : "text-slate-400"
                                  }`}
                                >
                                  {formatTime(message.createdAt)}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Быстрые ответы и поле оператора */}
                    {/* Статус обращения, быстрые ответы и поле оператора */}
<div className="border-t border-slate-200 bg-white p-3 sm:p-4">
  {selected.status === "closed" ? (
    <div className="rounded-xl bg-slate-100 px-4 py-3 text-center text-sm text-slate-500">
      Обращение завершено. Отправка сообщений недоступна.
    </div>
  ) : isClaimedByOther ? (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Headphones size={20} />
        </div>

        <div className="min-w-0">
          <p className="font-bold text-amber-900">
            Обращение уже в работе
          </p>

          <p className="mt-1 text-sm leading-5 text-amber-800">
            Отвечает оператор{" "}
            <strong>
              {selected.supportClaimedBy?.name ||
                "поддержки BB"}
            </strong>
            . Вы можете просматривать переписку, но отправлять сообщения
            по этому обращению нельзя.
          </p>
        </div>
      </div>
    </div>
  ) : !isClaimedByMe ? (
    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
      <p className="font-bold text-slate-900">
        Обращение ожидает оператора
      </p>

      <p className="mt-1 text-sm leading-5 text-slate-600">
        Нажмите кнопку ниже, чтобы закрепить обращение за собой и начать
        отвечать клиенту.
      </p>

      <button
        type="button"
        onClick={() => handleClaimSupportConversation(selected)}
        disabled={loading || sending}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1764d8] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <MessageCircle size={18} />
        {loading ? "Берём обращение..." : "Ответить и взять в работу"}
      </button>
    </div>
  ) : (
    <>
      <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2">
        <p className="text-xs font-semibold text-emerald-800">
          <Check size={14} className="mr-1 inline" />
          Обращение закреплено за вами
        </p>

        <span className="text-[10px] text-emerald-700">
          Можно отвечать
        </span>
      </div>

      <div className="mb-3 rounded-2xl border border-blue-100 bg-slate-50 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-700">
            Быстрые ответы
          </p>

          <span className="text-[10px] text-slate-400">
            Отправка в один клик
          </span>
        </div>

        <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto">
          {SUPPORT_QUICK_REPLIES.map((reply) => (
            <button
              key={reply.label}
              type="button"
              disabled={sending || loading}
              onClick={() => handleQuickReply(reply)}
              className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-left text-xs font-semibold text-[#1764d8] transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {reply.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-end gap-2"
      >
        <textarea
          name="operatorReply"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          rows={2}
          maxLength={5000}
          placeholder="Ответить клиенту..."
          disabled={sending || loading || closing}
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!text.trim() || sending || loading}
          aria-label="Отправить ответ клиенту"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 text-white transition hover:bg-[#1764d8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Send size={18} />
        </button>
      </form>
    </>
  )}
</div>
                  </>
                )}
              </div>
            </div>
          </section>
        )}
      </>
    );
  }

  // =====================================================
  // КЛИЕНТСКИЙ ВИДЖЕТ
  // =====================================================

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Открыть поддержку"
          className="fixed bottom-5 right-5 z-9999 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 text-white shadow-xl transition hover:-translate-y-1 hover:bg-blue-700 active:scale-95"
        >
          <MessageCircle size={25} />

          <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-white">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1764d8]" />
          </span>

          {unreadSupportCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadSupportCount > 99 ? "99+" : unreadSupportCount}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="fixed bottom-3 right-3 z-9999 flex h-[min(680px,calc(100dvh-24px))] w-[calc(100vw-24px)] max-w-97.5 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between gap-3 bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
                <Headphones size={23} />
              </div>

              <div>
                <div className="text-base font-bold">Поддержка</div>
                <div className="flex items-center gap-1 text-xs text-green-50">
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                  Мы на связи
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {conversation?.status === "active" &&
                messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCloseConfirm(true)}
                    className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold transition hover:bg-white/20"
                  >
                    Завершить
                  </button>
                )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть поддержку"
                className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/15"
              >
                <X size={21} />
              </button>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
            {loading ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              </div>
            ) : isClosed ? (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto px-4 py-4 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                  <Check size={34} className="text-blue-600" />
                </div>

                {ratingSent ? (
                  <>
                    <h3 className="text-2xl font-bold text-slate-900">
                      Спасибо! 💚
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Спасибо за вашу оценку качества обслуживания.
                    </p>
                    <div className="mt-4 text-5xl">
                      {
                        RATING_OPTIONS.find(
                          (item) => item.value === selectedRating
                        )?.emoji
                      }
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-2xl font-bold text-slate-900">
                      Разговор завершён
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Спасибо, что обратились в нашу поддержку!
                    </p>

                    <div className="mt-4 w-full max-w-80 shrink-0">
                      <p className="text-sm font-semibold text-slate-800">
                        Как вам обслуживание?
                      </p>

                      <div className="mt-3 flex flex-wrap justify-center gap-2">
                        {CLOSING_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              setSelectedClosingTag(tag);
                              setRatingComment(tag);
                            }}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                              selectedClosingTag === tag
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-center gap-2">
                        {RATING_OPTIONS.map((item) => (
                          <button
                            key={item.value}
                            type="button"
                            aria-label={item.label}
                            aria-pressed={selectedRating === item.value}
                            onClick={() => setSelectedRating(item.value)}
                            className={`flex h-11 w-11 items-center justify-center rounded-2xl text-2xl transition ${
                              selectedRating === item.value
                                ? "scale-110 bg-white shadow-lg"
                                : "bg-white/60 hover:bg-white"
                            }`}
                          >
                            {item.emoji}
                          </button>
                        ))}
                      </div>

                      <div className="mt-2 text-center text-xs text-slate-500">
                        {
                          RATING_OPTIONS.find(
                            (item) => item.value === selectedRating
                          )?.label
                        }
                      </div>

                      <label
                        htmlFor="support-rating-comment"
                        className="mb-2 mt-4 block text-left text-sm font-medium text-slate-700"
                      >
                        Ваш отзыв — по желанию
                      </label>

                      <textarea
                        id="support-rating-comment"
                        name="supportRatingComment"
                        value={ratingComment}
                        onChange={(e) =>
                          setRatingComment(e.target.value.slice(0, 1000))
                        }
                        rows={3}
                        maxLength={1000}
                        placeholder="Что понравилось или что улучшить?"
                        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      <button
                        type="button"
                        disabled={!selectedRating || ratingSending}
                        onClick={handleRating}
                        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1764d8] font-semibold text-white transition hover:bg-blue-700 disabled:bg-slate-300"
                      >
                        <Star size={17} />
                        {ratingSending ? "Отправляем..." : "Оставить отзыв"}
                      </button>

                      <button
                        type="button"
                        disabled={ratingSending}
                        onClick={() => setRatingSent(true)}
                        className="mt-3 w-full text-sm text-slate-400 hover:text-slate-600"
                      >
                        Пропустить оценку
                      </button>
                    </div>
                  </>
                )}

                <button
  type="button"
  onClick={handleNewConversation}
  disabled={loading}
  className="mt-4 mb-2 h-12 w-full max-w-80 shrink-0 rounded-xl   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 font-semibold text-white transition hover:bg-[#1764d8] disabled:opacity-50"
>
  {loading ? "Открываем..." : "Начать новый разговор"}
</button>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
                  {messages.length === 0 && (
                    <div className="py-5">
                      {!visitorName ? (
                        <>
                          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-[#101d3b] to-[#1764d8] text-white">
                            <Headphones size={30} />
                          </div>

                          <div className="mt-5 text-center">
                            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                              BB · Поддержка
                            </p>
                            <h3 className="mt-2 text-2xl font-extrabold text-[#101d3b]">
                              Добро пожаловать! 👋
                            </h3>
                            <p className="mx-auto mt-2 max-w-67.5 text-sm leading-6 text-slate-500">
                              Мы готовы помочь вам разобраться с любым вопросом.
                            </p>
                          </div>

                          <form
                            onSubmit={handleSaveName}
                            className="mt-6 space-y-3"
                          >
                            <label
                              htmlFor="support-visitor-name"
                              className="block text-sm font-semibold text-slate-800"
                            >
                              Как к вам обращаться?
                            </label>

                            <input
                              id="support-visitor-name"
                              name="supportVisitorName"
                              type="text"
                              autoComplete="given-name"
                              maxLength={50}
                              required
                              value={nameInput}
                              onChange={(e) => {
                                setNameInput(e.target.value);
                                setNameError("");
                              }}
                              placeholder="Введите ваше имя"
                              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                            <label
  htmlFor="support-visitor-email"
  className="block text-sm font-semibold text-slate-800"
>
  Ваш email
</label>

<input
  id="support-visitor-email"
  name="supportVisitorEmail"
  type="email"
  autoComplete="email"
  maxLength={254}
  required
  value={emailInput}
  onChange={(e) => {
    setEmailInput(e.target.value);
    setNameError("");
  }}
  placeholder="example@mail.com"
  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
/>

                            {nameError && (
                              <p className="text-xs text-red-600">
                                {nameError}
                              </p>
                            )}

                            <button
  type="submit"
  disabled={
    loading ||
    nameInput.trim().length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())
  }
  className="flex w-full items-center justify-center gap-2 rounded-2xl   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#1764d8] disabled:opacity-40"
>
  {loading ? "Открываем обращение..." : "Начать общение"}
  <MessageCircle size={17} />
</button>
                          </form>
                        </>
                      ) : (
                        <>
                          <h3 className="text-center text-xl font-extrabold text-slate-900">
                            Рады знакомству, {visitorName}! 👋
                          </h3>
                          <p className="mx-auto mt-2 max-w-67.5 text-center text-sm leading-6 text-slate-500">
                            Выберите тему обращения или напишите нам сообщение.
                          </p>

                          <div className="mt-5">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                              Популярные вопросы
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {QUICK_START_TOPICS.map((topic) => (
                                <button
                                  key={topic.label}
                                  type="button"
                                  disabled={sending || loading}
                                  onClick={() => handleQuickStart(topic.text)}
                                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-[#101d3b] shadow-sm transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                                >
                                  {topic.label}
                                </button>
                              ))}
                            </div>

                            <p className="mt-3 text-xs text-slate-400">
                              Или напишите свой вопрос ниже.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {messages.map((message) => {
                    const own =
                      getMessageSenderId(message) === getId(user);

                    return (
                      <div
                        key={message._id}
                        className={`flex ${
                          own ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-5 ${
                            own
                              ? "rounded-br-md bg-[#1764d8] text-white"
                              : "rounded-bl-md bg-white text-slate-800 shadow-sm"
                          }`}
                        >
                          <div className="whitespace-pre-wrap wrap-break-word">
                            {message.text}
                          </div>

                          <div
                            className={`mt-1 text-right text-[10px] ${
                              own ? "text-blue-100" : "text-slate-400"
                            }`}
                          >
                            {formatTime(message.createdAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-200 bg-white p-3">
                  <form
                    onSubmit={handleSend}
                    className="flex items-end gap-2"
                  >
                    <textarea
                      name="supportMessage"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          handleSend(e);
                        }
                      }}
                      rows={1}
                      maxLength={5000}
                      placeholder="Напишите сообщение..."
                      disabled={sending || loading || isClosed}
                      className="min-h-11 max-h-25 min-w-0 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
                    />

                    <button
                      type="submit"
                      disabled={
  !text.trim() ||
  sending ||
  loading ||
  isClosed
}
                      aria-label="Отправить сообщение"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
 text-white transition hover:bg-[#1764d8] disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>

          {/* Подтверждение завершения разговора */}
          {showCloseConfirm && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 p-5 backdrop-blur-sm">
              <div className="w-full rounded-3xl bg-white p-6 shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <Check size={27} className="text-blue-600" />
                </div>

                <h3 className="mt-4 text-center text-xl font-bold text-slate-900">
                  Завершить разговор?
                </h3>

                <p className="mt-2 text-center text-sm leading-5 text-slate-500">
                  После завершения вы сможете оценить качество обслуживания.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCloseConfirm(false)}
                    className="h-11 rounded-xl bg-slate-100 font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    Отмена
                  </button>

                  <button
                    type="button"
                    onClick={handleCloseConversation}
                    disabled={closing || messages.length === 0}
                    className="h-11 rounded-xl bg-[#1764d8] font-semibold text-white transition hover:bg-blue-700 disabled:bg-slate-300"
                  >
                    {closing ? "Завершаем..." : "Завершить"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
