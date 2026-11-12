import { useCallback, useEffect, useState } from "react";

import {
  getOrCreateAdminConversation,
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
} from "./utils/supportHelpers";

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

  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [selectedClosingTag, setSelectedClosingTag] = useState("");
  const [deletingConversationId, setDeletingConversationId] = useState("");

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
setRatingSkipped(false);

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

        setMessages(extractMessages(response));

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
setRatingSkipped(false);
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
  setRatingSkipped(false);
  return;
}

setConversation(conv);
setSelectedRating(conv.supportRating || null);
setRatingComment(conv.supportRatingComment || "");
setRatingSent(
  Boolean(conv.supportRatedAt || conv.supportRating)
);
setRatingSkipped(false);

const messagesResponse = await getMessages(conv._id);
setMessages(extractMessages(messagesResponse));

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

        setMessages(extractMessages(response));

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

  resetRating();

  setSelectedClosingTag("");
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
