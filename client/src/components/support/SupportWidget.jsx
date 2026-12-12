import { useCallback, useEffect, useRef, useState } from "react";

import {
  getOrCreateAdminConversation,
  getActiveAdminConversation,
  getConversations, 
  getMessages,
  sendMessage,
  closeSupportConversation,
  markConversationAsRead,
  getSupportConversations,
  claimSupportConversation,
  deleteConversation,
  createGuestSupportConversation,
  getGuestSupportMessages,
  sendGuestSupportMessage,
  closeGuestSupportConversation,
  getSupportUnreadCount,
} from "../../api/chatApi";

import { useAuthStore } from "../../store/authStore";
import SupportOperatorPanel from "./components/SupportOperatorPanel";
import SupportClientPanel from "./components/SupportClientPanel";
import useSupportGuestSession from "./hooks/useSupportGuestSession";
import useSupportSocket from "./hooks/useSupportSocket";
import useSupportRating from "./hooks/useSupportRating";
import useSupportVisitorProfile from "./hooks/useSupportVisitorProfile";

import {
  QUICK_START_TOPICS,
  RATING_OPTIONS,
  CLOSING_TAGS,
} from "./utils/supportConstants";
import {
  getId,
  extractMessages,
  getMessageSenderId,
} from "./utils/supportHelpers";

export default function SupportWidget() {
  const { user } = useAuthStore();

  // const isSupportStaff =
  //   user?.role === "admin" || user?.isSupport === true;

  const isSupportStaff =
  ["admin", "moderator"].includes(user?.role) ||
  user?.isSupport === true;

  const [open, setOpen] = useState(false);

  const [visitorName, setVisitorName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState("");

  const [conversation, setConversation] = useState(null);
  const conversationRef = useRef(conversation);

useEffect(() => {
  conversationRef.current = conversation;
}, [conversation]);
  const [selectedSupportConversation, setSelectedSupportConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const [supportConversations, setSupportConversations] = useState([]);
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [selectedClosingTag, setSelectedClosingTag] = useState("");
  const [deletingConversationId, setDeletingConversationId] = useState("");
  const [needsNewConversation, setNeedsNewConversation] = useState(false);

const currentUserId = getId(user);

const activeConversation = isSupportStaff
  ? selectedSupportConversation
  : conversation;

const claimedById = getId(
  selectedSupportConversation?.supportClaimedBy
);

const isClaimedByMe =
  Boolean(selectedSupportConversation?._id) &&
  claimedById === currentUserId;

const isClosed = activeConversation?.status === "closed";

const {
  guestId,
  visitorEmail,
  setVisitorEmail,
  emailInput,
  setEmailInput,
  guestToken,
  setGuestToken,
} = useSupportGuestSession({
  userId: user?._id,
  setVisitorName,
  setNameInput,
});

const { handleSaveName } = useSupportVisitorProfile({
  user,
  isSupportStaff,
  guestId,
  nameInput,
  emailInput,
  setVisitorName,
  setNameInput,
  setNameError,
  setVisitorEmail,
  setEmailInput,
});
const {
  selectedRating,
  setSelectedRating,
  ratingComment,
  setRatingComment,
  ratingSent,
  setRatingSent,
  ratingSkipped,
  setRatingSkipped,
  ratingSending,
  handleRating,
  handleSkipRating,
  resetRating,
} = useSupportRating({
  user,
  conversation,
  guestToken,
  setConversation,
});

// =====================================================
// ВОССТАНОВЛЕНИЕ ГОСТЕВОГО ОБРАЩЕНИЯ ПОСЛЕ ПЕРЕЗАГРУЗКИ
// =====================================================

useEffect(() => {
  if (user?._id || isSupportStaff) return;

  const savedToken = localStorage.getItem(
    "bb-support-guest-token"
  );

  const savedConversation = localStorage.getItem(
    "bb-support-guest-conversation"
  );

  if (!savedToken || !savedConversation) return;

  try {
    const parsedConversation = JSON.parse(savedConversation);

    if (!parsedConversation?._id) return;

    setGuestToken(savedToken);
    setConversation(parsedConversation);

    setSelectedRating(
      parsedConversation.supportRating || null
    );

    setRatingComment(
      parsedConversation.supportRatingComment || ""
    );

    setRatingSent(
      Boolean(
        parsedConversation.supportRatedAt ||
        parsedConversation.supportRating
      )
    );

    setRatingSkipped(false);
  } catch (error) {
    console.error(
      "Ошибка восстановления гостевого обращения:",
      error
    );
  }
}, [user?._id, isSupportStaff, setGuestToken]);
  // Непрочитанные сообщения клиента.
 const loadSupportUnreadCount = useCallback(async () => {
  if (!user?._id || isSupportStaff) {
    setUnreadSupportCount(0);
    return;
  }

  try {
    const response = await getSupportUnreadCount();

    setUnreadSupportCount(
      Number(response.data?.unreadCount || 0)
    );
  } catch (error) {
    console.error(
      "Ошибка загрузки непрочитанных сообщений поддержки:",
      error
    );
  }
}, [user?._id, isSupportStaff]);
// =====================================================
// АВТОМАТИЧЕСКОЕ ОБНОВЛЕНИЕ НЕПРОЧИТАННЫХ СООБЩЕНИЙ
// Авторизованный клиент.
// Работает даже при закрытом окне поддержки.
// =====================================================

useEffect(() => {
  if (!user?._id || isSupportStaff) {
    setUnreadSupportCount(0);
    return;
  }

  // Сразу загружаем количество непрочитанных сообщений.
  loadSupportUnreadCount();

  // Затем проверяем каждые 4 секунды.
  const interval = setInterval(() => {
    loadSupportUnreadCount();
  }, 4000);

  return () => clearInterval(interval);
}, [
  user?._id,
  isSupportStaff,
  loadSupportUnreadCount,
]);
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
setRatingComment(newConversation.supportRatingComment || "");
setRatingSent(
  Boolean(
    newConversation.supportRatedAt ||
    newConversation.supportRating
  )
);
setRatingSkipped(false);

    return {
      conversation: newConversation,
      token: newToken,
    };
  }, [guestId, visitorName, visitorEmail]);

   // Загрузка диалога клиента.
  
  // Загрузка диалога клиента.
 const loadConversation = useCallback(async () => {
  if (isSupportStaff) return;

  // После завершённого разговора показываем приветствие.
  // Новое обращение автоматически не создаём.
  if (needsNewConversation) {
    setMessages([]);
    setLoading(false);
    return;
  }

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

      // Если гостевое обращение завершено —
      // показываем приветствие вместо старой переписки.
      if (guestConversation.status === "closed") {
        setConversation(null);
        conversationRef.current = null;
        setMessages([]);
        setNeedsNewConversation(true);
        return;
      }

      setGuestToken(token);
      setConversation(guestConversation);

      setSelectedRating(
        guestConversation.supportRating || null
      );

      setRatingComment(
        guestConversation.supportRatingComment || ""
      );

      setRatingSent(
        Boolean(
          guestConversation.supportRatedAt ||
          guestConversation.supportRating
        )
      );

      setRatingSkipped(false);

      let response;

      try {
        response = await getGuestSupportMessages(token);
      } catch (error) {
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
      const loadedMessages = extractMessages(response);

      setMessages(loadedMessages);

      if (loadedMessages.length > 0) {
        localStorage.setItem(
          "bb-support-guest-last-seen-message",
          getId(loadedMessages[loadedMessages.length - 1])
        );
      }

      setUnreadSupportCount(0);

      if (data.conversation) {
        const updatedConversation = {
          ...guestConversation,
          ...data.conversation,
        };

        // Обращение могло завершиться во время загрузки.
        if (updatedConversation.status === "closed") {
          setConversation(null);
          conversationRef.current = null;
          setMessages([]);
          setNeedsNewConversation(true);
          return;
        }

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

        setRatingSkipped(false);
      }

      return;
    }

// =========================
// АВТОРИЗОВАННЫЙ КЛИЕНТ
// =========================

let conv = conversationRef.current;

// Если обращение уже завершено —
// не создаём новое автоматически.
if (conv?._id && conv.status === "closed") {
  setNeedsNewConversation(true);
  setMessages([]);
  return;
}

// Только получаем существующее активное обращение.
// GET не должен создавать новое обращение.
const response = await getActiveAdminConversation();

const data = response.data || {};
conv = data?.conversation ?? data;

// Активного обращения нет.
// Показываем приветствие, но ничего не создаём.
if (!conv?._id) {
  setConversation(null);
  conversationRef.current = null;
  setMessages([]);
  setNeedsNewConversation(false);
  return;
}

setConversation(conv);

setSelectedRating(conv.supportRating || null);

setRatingComment(
  conv.supportRatingComment || ""
);

setRatingSent(
  Boolean(
    conv.supportRatedAt ||
    conv.supportRating
  )
);

setRatingSkipped(false);

// Загружаем историю существующего обращения.
const messagesResponse = await getMessages(conv._id);
const loadedMessages = extractMessages(messagesResponse);

setMessages(loadedMessages);

if (conv.status !== "closed") {
  await markConversationAsRead(conv._id);
  setUnreadSupportCount(0);
}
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
  setGuestToken,
  needsNewConversation,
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

        setMessages(extractMessages(response));

        if (data.conversation) {
          setConversation((prev) => ({
            ...prev,
            ...data.conversation,
          }));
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

      setMessages(extractMessages(messagesResponse));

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

// =====================================================
// ПЕРИОДИЧЕСКОЕ ОБНОВЛЕНИЕ ГОСТЕВОГО ЧАТА
// Работает даже при закрытом окне.
// =====================================================

useEffect(() => {
  if (
    user?._id ||
    isSupportStaff ||
    !guestToken ||
    !conversation?._id
  ) {
    return;
  }

  let cancelled = false;

  const refreshGuestMessages = async () => {
    try {
      const response = await getGuestSupportMessages(guestToken);

      if (cancelled) return;

      const data = response.data || {};
      const updatedMessages = extractMessages(response);

      // Обновляем информацию об обращении.
      if (data.conversation) {
        const savedConversation =
          localStorage.getItem(
            "bb-support-guest-conversation"
          );

        let previousConversation = conversation;

        try {
          if (savedConversation) {
            previousConversation = JSON.parse(savedConversation);
          }
        } catch {
          // Используем состояние React, если данные повреждены.
        }

        const updatedConversation = {
          ...previousConversation,
          ...data.conversation,
        };

        setConversation((previous) => ({
          ...previous,
          ...data.conversation,
        }));

        localStorage.setItem(
          "bb-support-guest-conversation",
          JSON.stringify(updatedConversation)
        );

        // Обновляем рейтинг, если он изменился на сервере.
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

      if (updatedMessages.length === 0) {
        if (open) {
          setMessages([]);
          setUnreadSupportCount(0);
        }

        return;
      }

      const lastMessage = updatedMessages[
        updatedMessages.length - 1
      ];

      const lastMessageId = getId(lastMessage);

      const lastSeenId = localStorage.getItem(
        "bb-support-guest-last-seen-message"
      );

      // Если маркера ещё нет, инициализируем его последним
      // сообщением. Старую историю не считаем непрочитанной.
      if (!lastSeenId) {
        localStorage.setItem(
          "bb-support-guest-last-seen-message",
          lastMessageId
        );

        if (open) {
          setMessages(updatedMessages);
          setUnreadSupportCount(0);
        }

        return;
      }

      const lastSeenIndex = updatedMessages.findIndex(
        (message) => getId(message) === lastSeenId
      );

      // Если старый маркер больше не найден в истории,
      // переинициализируем его, чтобы не показывать всю
      // старую переписку как новые сообщения.
      if (lastSeenIndex === -1) {
        localStorage.setItem(
          "bb-support-guest-last-seen-message",
          lastMessageId
        );

        if (open) {
          setMessages(updatedMessages);
          setUnreadSupportCount(0);
        }

        return;
      }

      const newMessages = updatedMessages.slice(
        lastSeenIndex + 1
      );

      // Сообщения, отправленные не гостем, считаем входящими.
      const incomingMessages = newMessages.filter(
        (message) => {
          const senderId = getMessageSenderId(message);

          return (
            senderId &&
            String(senderId) !== String(guestId)
          );
        }
      );

      if (open) {
        // Окно открыто — показываем актуальную переписку.
        setMessages(updatedMessages);
        setUnreadSupportCount(0);

        localStorage.setItem(
          "bb-support-guest-last-seen-message",
          lastMessageId
        );
      } else {
        // Окно закрыто — сохраняем количество новых ответов.
        setUnreadSupportCount(incomingMessages.length);
      }
    } catch (error) {
      if (cancelled) return;

      if (error?.response?.status === 404) {
        console.error(
          "Гостевое обращение не найдено. Проверяем восстановление сессии."
        );

        try {
          const recovered = await recoverGuestConversation();

          if (!recovered || cancelled) return;

          localStorage.removeItem(
            "bb-support-guest-last-seen-message"
          );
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

  refreshGuestMessages();

  const interval = setInterval(
    refreshGuestMessages,
    4000
  );

  return () => {
    cancelled = true;
    clearInterval(interval);
  };
}, [
  open,
  user?._id,
  isSupportStaff,
  guestToken,
  conversation?._id,
  guestId,
  recoverGuestConversation,
]);

  // Socket.IO: синхронизация сообщений и обращений.
useSupportSocket({
  user,
  isSupportStaff,
  open,
  conversation,
  selectedSupportConversation,

  setConversation,
  setSelectedSupportConversation,
  setSupportConversations,
  setMessages,
  setUnreadSupportCount,
  setShowCloseConfirm,

  loadOperatorConversations,
  loadSupportUnreadCount,
});


// =====================================================
// КРЕСТИК: СКРЫТЬ ОКНО ПОДДЕРЖКИ
// =====================================================

const handleWidgetClose = () => {
  // Если разговор завершён — при следующем открытии
  // показываем приветственное окно.
  if (conversation?.status === "closed") {
    setConversation(null);
    conversationRef.current = null;

    setMessages([]);
    setText("");

    setNeedsNewConversation(true);

    resetRating();
    setShowCloseConfirm(false);
    setSelectedClosingTag("");
  }

  // Если разговор активен — ничего не сбрасываем.
  // При повторном открытии покажем прежнюю переписку.
  setOpen(false);
};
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
setShowCloseConfirm(false);
setSelectedClosingTag("");
setUnreadSupportCount(0);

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

 // Создание нового обращения клиента.
const handleNewConversation = () => {
  setMessages([]);
  setText("");

  setConversation(null);
  conversationRef.current = null;

  setNeedsNewConversation(false);

  setUnreadSupportCount(0);

  resetRating();

  setSelectedClosingTag("");
  setShowCloseConfirm(false);
  setNameError("");

  if (!user?._id) {
    localStorage.removeItem("bb-support-guest-token");
    localStorage.removeItem("bb-support-guest-conversation");
    localStorage.removeItem("bb-support-guest-last-seen-message");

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
  return (
    <SupportOperatorPanel
      open={open}
      setOpen={setOpen}
      conversations={supportConversations}
      selectedConversation={selectedSupportConversation}
      messages={messages}
      user={user}
      loading={loading}
      sending={sending}
      closing={closing}
      text={text}
      setText={setText}
      deletingConversationId={deletingConversationId}
      onRefresh={handleRefreshOperatorInbox}
      onSelectConversation={handleSelectSupportConversation}
      onDeleteConversation={handleDeleteSupportConversation}
      onClaimConversation={handleClaimSupportConversation}
      onQuickReply={handleQuickReply}
      onSend={handleSend}
    />
  );
}

 // =====================================================
// КЛИЕНТСКИЙ ВИДЖЕТ
// =====================================================

return (
  <SupportClientPanel
    open={open}
    setOpen={setOpen}
    onCloseWidget={handleWidgetClose}
    unreadSupportCount={unreadSupportCount}

    conversation={conversation}
    messages={messages}
    text={text}
    setText={setText}
    loading={loading}
    sending={sending}
    closing={closing}
    isClosed={isClosed}

    visitorName={visitorName}
    nameInput={nameInput}
    setNameInput={setNameInput}
    setNameError={setNameError}
    emailInput={emailInput}
    setEmailInput={setEmailInput}
    nameError={nameError}

    ratingSent={ratingSent}
    ratingSkipped={ratingSkipped}
    selectedRating={selectedRating}
    setSelectedRating={setSelectedRating}
    ratingComment={ratingComment}
    setRatingComment={setRatingComment}
    ratingSending={ratingSending}

    showCloseConfirm={showCloseConfirm}
    setShowCloseConfirm={setShowCloseConfirm}
    selectedClosingTag={selectedClosingTag}
    setSelectedClosingTag={setSelectedClosingTag}

    ratingOptions={RATING_OPTIONS}
    quickStartTopics={QUICK_START_TOPICS}
    closingTags={CLOSING_TAGS}
    currentUserId={getId(user)}

    onSaveName={handleSaveName}
    onQuickStart={handleQuickStart}
    onSend={handleSend}
    onCloseConversation={handleCloseConversation}
    onRating={handleRating}
    onSkipRating={handleSkipRating}
    onNewConversation={handleNewConversation}
  />
);
}
