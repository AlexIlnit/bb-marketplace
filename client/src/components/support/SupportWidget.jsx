import {
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  MessageCircle,
  X,
  Send,
  Check,
  Headphones,
} from "lucide-react";

import {
  getOrCreateAdminConversation,
  getConversations,
  getMessages,
  sendMessage,
  closeSupportConversation,
  rateSupportConversation,
  markConversationAsRead,
} from "../../api/chatApi";

import { useAuthStore } from "../../store/authStore";

import { socket } from "../../socket";

const ratingOptions = [
  {
    value: 1,
    emoji: "😡",
    label: "Ужасно",
  },
  {
    value: 2,
    emoji: "😕",
    label: "Плохо",
  },
  {
    value: 3,
    emoji: "😐",
    label: "Нормально",
  },
  {
    value: 4,
    emoji: "😊",
    label: "Хорошо",
  },
  {
    value: 5,
    emoji: "🤩",
    label: "Отлично",
  },
];

const quickStartTopics = [
  { label: "🔐 Не могу войти", text: "Здравствуйте! Не могу войти в свой аккаунт." },
  { label: "📦 Объявление", text: "Здравствуйте! У меня проблема с объявлением." },
  { label: "🔔 Уведомления", text: "Здравствуйте! У меня не приходят уведомления." },
  { label: "💳 Оплата", text: "Здравствуйте! У меня вопрос по оплате." },
  { label: "💬 Другой вопрос", text: "Здравствуйте! Мне нужна помощь по другому вопросу." },
];

const closingFeedbackTags = [
  "Вопрос решён",
  "Не нашёл нужную функцию",
  "Техническая проблема",
  "Долго ждал ответ",
  "Другое",
];

export default function SupportWidget() {
  // =====================================================
  // AUTH
  // =====================================================

  const { user } = useAuthStore();

  const [visitorName, setVisitorName] = useState("");
const [nameInput, setNameInput] = useState("");
const [nameError, setNameError] = useState("");

useEffect(() => {
  if (!user?._id) return;

  const savedName = localStorage.getItem(
    `bb-support-name-${user._id}`
  );

  if (savedName) {
    setVisitorName(savedName);
    setNameInput(savedName);
  }
}, [user?._id]);

const handleSaveName = (e) => {
  e.preventDefault();

  const name = nameInput.trim().replace(/\s+/g, " ");

  if (name.length < 2) {
    setNameError("Введите имя — минимум 2 символа.");
    return;
  }

  if (name.length > 50) {
    setNameError("Имя должно быть не длиннее 50 символов.");
    return;
  }

  setNameError("");
  setVisitorName(name);

  localStorage.setItem(
    `bb-support-name-${user._id}`,
    name
  );
};

  const isSupportStaff =
    user?.role === "admin" ||
    user?.isSupport === true;

  // =====================================================
  // STATE
  // =====================================================

  const [unreadSupportCount, setUnreadSupportCount] =
    useState(0);

  const [open, setOpen] = useState(false);

  const [conversation, setConversation] =
    useState(null);

  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");

  const [loading, setLoading] = useState(false);

  const [sending, setSending] = useState(false);

  const [closing, setClosing] = useState(false);

  const [showCloseConfirm, setShowCloseConfirm] =
    useState(false);

  const [selectedRating, setSelectedRating] =
    useState(null);

  const [ratingSending, setRatingSending] =
    useState(false);

  const [ratingSent, setRatingSent] =
    useState(false);

  const [ratingComment, setRatingComment] =
    useState("");

  const [selectedClosingTag, setSelectedClosingTag] =
  useState("");

  // =====================================================
  // Загрузка количества непрочитанных сообщений поддержки
  // =====================================================

  const loadSupportUnreadCount = useCallback(
    async () => {
      try {
        if (!user?._id || isSupportStaff) {
          setUnreadSupportCount(0);
          return;
        }

        const response =
          await getConversations();

        const conversations =
          response.data || [];

        const supportUnread =
          conversations
            .filter(
              (item) =>
                item.isSupportChat === true
            )
            .reduce(
              (total, item) =>
                total +
                Number(
                  item.unreadCount || 0
                ),
              0
            );

        setUnreadSupportCount(
          supportUnread
        );
      } catch (error) {
        console.error(
          "Ошибка загрузки непрочитанных сообщений поддержки:",
          error
        );
      }
    },
    [user?._id, isSupportStaff]
  );

  // =====================================================
  // Загрузка support-чата
  // =====================================================

  const loadConversation =
    useCallback(async () => {
      try {
        setLoading(true);

        const response =
          await getOrCreateAdminConversation();

        const conv = response.data;

        setConversation(conv);

        setSelectedRating(
          conv.supportRating || null
        );

        setRatingComment(
          conv.supportRatingComment || ""
        );

        setRatingSent(
          Boolean(conv.supportRating)
        );

        // -------------------------------------------------
        // Если разговор закрыт
        // -------------------------------------------------

        if (conv.status === "closed") {
          setMessages([]);

          await loadSupportUnreadCount();

          return;
        }

        // -------------------------------------------------
        // Загружаем сообщения
        // -------------------------------------------------

        const messagesResponse =
          await getMessages(conv._id);

        setMessages(
          messagesResponse.data || []
        );

        // -------------------------------------------------
        // Помечаем сообщения поддержки прочитанными
        // -------------------------------------------------

        try {
          await markConversationAsRead(
            conv._id
          );
        } catch (readError) {
          console.error(
            "Ошибка отметки support-чата как прочитанного:",
            readError
          );
        }

        // -------------------------------------------------
        // Badge должен исчезнуть сразу
        // -------------------------------------------------

        setUnreadSupportCount(0);
      } catch (error) {
        console.error(
          "Ошибка загрузки поддержки:",
          error
        );
      } finally {
        setLoading(false);
      }
    }, [
      loadSupportUnreadCount,
    ]);

  // =====================================================
  // Первичная загрузка unread
  // =====================================================

  useEffect(() => {
    if (
      !user?._id ||
      isSupportStaff
    ) {
      setUnreadSupportCount(0);
      return;
    }

    loadSupportUnreadCount();
  }, [
    user?._id,
    isSupportStaff,
    loadSupportUnreadCount,
  ]);

  // =====================================================
  // Открытие виджета
  // =====================================================

  useEffect(() => {
    if (
      !open ||
      !user?._id ||
      isSupportStaff
    ) {
      return;
    }

    loadConversation();
  }, [
    open,
    user?._id,
    isSupportStaff,
    loadConversation,
  ]);

  // =====================================================
  // SOCKET
  // =====================================================

  useEffect(() => {
    if (
      !socket ||
      !user?._id ||
      isSupportStaff
    ) {
      return;
    }

    const handleNewMessage = async (
      message
    ) => {
      if (!message) return;

      const conversationId =
        message.conversationId
          ? String(message.conversationId)
          : null;

      if (!conversationId) {
        return;
      }

      const senderId = String(
        message.senderId?._id ||
          message.senderId ||
          ""
      );

      const currentUserId = String(
        user._id
      );

      const isOwnMessage =
        senderId === currentUserId;

      const currentConversationId =
        conversation?._id
          ? String(conversation._id)
          : null;

      // =================================================
      // 1. Открытый текущий support-чат
      // =================================================

      if (
        open &&
        currentConversationId &&
        conversationId ===
          currentConversationId
      ) {
        // Не добавляем собственное сообщение второй раз
        if (!isOwnMessage) {
          setMessages((prev) => {
            const exists = prev.some(
              (item) =>
                String(item._id) ===
                String(message._id)
            );

            if (exists) {
              return prev;
            }

            return [
              ...prev,
              message,
            ];
          });
        }

        // ------------------------------------------------
        // Сообщение сразу считается прочитанным
        // ------------------------------------------------

        try {
          await markConversationAsRead(
            conversationId
          );
        } catch (error) {
          console.error(
            "Ошибка отметки сообщения поддержки:",
            error
          );
        }

        setUnreadSupportCount(0);

        return;
      }

      // =================================================
      // 2. Собственное сообщение
      // =================================================

      if (isOwnMessage) {
        return;
      }

      // =================================================
      // 3. Получаем актуальный список разговоров
      // =================================================

      try {
        const response =
          await getConversations();

        const conversations =
          response.data || [];

        // ------------------------------------------------
        // Ищем именно этот разговор
        // ------------------------------------------------

        const target =
          conversations.find(
            (item) =>
              String(item._id) ===
              conversationId
          );

        // Обычные чаты SupportWidget игнорирует
        if (
          !target?.isSupportChat
        ) {
          return;
        }

        // ------------------------------------------------
        // Считаем только support unread
        // ------------------------------------------------

        const supportUnread =
          conversations
            .filter(
              (item) =>
                item.isSupportChat ===
                true
            )
            .reduce(
              (total, item) =>
                total +
                Number(
                  item.unreadCount || 0
                ),
              0
            );

        setUnreadSupportCount(
          supportUnread
        );
      } catch (error) {
        console.error(
          "Ошибка обновления badge поддержки:",
          error
        );
      }
    };

    // =====================================================
    // Закрытие support-чата оператором
    // =====================================================

    const handleConversationClosed = ({
      conversationId,
    }) => {
      if (!conversationId) {
        return;
      }

      if (
        !conversation?._id ||
        String(conversationId) !==
          String(conversation._id)
      ) {
        return;
      }

      setConversation((prev) => {
        if (!prev) return prev;

        return {
          ...prev,
          status: "closed",
          closedAt: new Date(),
        };
      });

      setMessages([]);

      setShowCloseConfirm(false);

      loadSupportUnreadCount();
    };

    socket.on(
      "newMessage",
      handleNewMessage
    );

    socket.on(
      "supportConversationClosed",
      handleConversationClosed
    );

    return () => {
      socket.off(
        "newMessage",
        handleNewMessage
      );

      socket.off(
        "supportConversationClosed",
        handleConversationClosed
      );
    };
  }, [
    user?._id,
    isSupportStaff,
    open,
    conversation?._id,
    loadSupportUnreadCount,
  ]);

  const handleQuickStart = async (messageText) => {
  if (
    sending ||
    loading ||
    !conversation ||
    conversation.status === "closed"
  ) {
    return;
  }

  try {
    setSending(true);

    const messageToSend =
  messages.length === 0 && visitorName
    ? `Меня зовут ${visitorName}.\n\n${messageText}`
    : messageText;

const response = await sendMessage({
  conversationId: conversation._id,
  text: messageToSend,
});

    const newMessage = response.data;

    setMessages((prev) => {
      if (
        prev.some(
          (item) =>
            String(item._id) === String(newMessage._id)
        )
      ) {
        return prev;
      }

      return [...prev, newMessage];
    });

    setText("");
  } catch (error) {
    console.error("Ошибка отправки быстрого обращения:", error);
  } finally {
    setSending(false);
  }
};

  // =====================================================
  // Отправка сообщения
  // =====================================================

  const handleSend = async (e) => {
    e?.preventDefault();

    const value = text.trim();

    if (!value || sending) {
      return;
    }

    if (!conversation) {
      return;
    }

    if (
      conversation.status === "closed"
    ) {
      return;
    }

    try {
      setSending(true);

      const messageToSend =
  messages.length === 0 && visitorName
    ? `Меня зовут ${visitorName}.\n\n${value}`
    : value;

      const response =
        await sendMessage({
          conversationId:
            conversation._id,
          text: value,
        });

      setMessages((prev) => {
        const exists = prev.some(
          (item) =>
            String(item._id) ===
            String(
              response.data._id
            )
        );

        if (exists) {
          return prev;
        }

        return [
          ...prev,
          response.data,
        ];
      });

      setText("");
    } catch (error) {
      console.error(
        "Ошибка отправки сообщения:",
        error
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // Завершение разговора
  // =====================================================

  const handleCloseConversation =
    async () => {
      if (!conversation) {
        setShowCloseConfirm(false);
        return;
      }

      if (
        conversation.status !==
        "active"
      ) {
        setShowCloseConfirm(false);
        return;
      }

      if (messages.length === 0) {
        setShowCloseConfirm(false);
        return;
      }

      if (closing) {
        return;
      }

      try {
        setClosing(true);

        const response =
          await closeSupportConversation(
            conversation._id
          );

        setConversation(
          response.data
        );

        setMessages([]);

        setShowCloseConfirm(false);

        setSelectedClosingTag("");

        setSelectedRating(null);

        setRatingComment("");

        setRatingSent(false);

        setUnreadSupportCount(0);
      } catch (error) {
        console.error(
          "Ошибка завершения разговора:",
          error
        );
      } finally {
        setClosing(false);
      }
    };

  // =====================================================
  // Оценка + отзыв
  // =====================================================

  const handleRating = async () => {
    if (
      !conversation ||
      !selectedRating ||
      ratingSending
    ) {
      return;
    }

    try {
      setRatingSending(true);

      const comment =
        ratingComment.trim();

      const response =
        await rateSupportConversation(
          conversation._id,
          selectedRating,
          comment
        );

      setRatingSent(true);

      setConversation((prev) => ({
        ...prev,
        supportRating:
          selectedRating,

        supportRatingComment:
          comment,

        supportRatedAt:
          response?.data
            ?.conversation
            ?.supportRatedAt ||
          new Date(),
      }));
    } catch (error) {
      console.error(
        "Ошибка отправки оценки:",
        error
      );

      alert(
        error?.response?.data
          ?.message ||
          "Не удалось отправить отзыв"
      );
    } finally {
      setRatingSending(false);
    }
  };

  // =====================================================
  // Новый разговор
  // =====================================================

  const handleNewConversation =
    async () => {
      try {
        setLoading(true);

        setMessages([]);

        setText("");

        setSelectedClosingTag("");

        setSelectedRating(null);

        setRatingComment("");

        setRatingSent(false);

        setShowCloseConfirm(false);

        const response =
          await getOrCreateAdminConversation();

        setConversation(
          response.data
        );

        setUnreadSupportCount(0);
      } catch (error) {
        console.error(
          "Ошибка создания нового разговора:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

  // =====================================================
  // ВАЖНО:
  // Все hooks уже вызваны выше.
  // Только теперь можно делать return.
  // =====================================================

  if (!user || isSupportStaff) {
    return null;
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <>
      {/* Кнопка поддержки */}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="
  fixed right-5 bottom-5 z-9999
  flex h-14 w-14 items-center justify-center
  rounded-2xl
  border border-white/20
  bg-[#101d3b] text-white
  shadow-[0_10px_35px_rgba(16,29,59,0.35)]
  transition-all duration-300
  hover:-translate-y-1 hover:bg-blue-700
  active:scale-95
"
        >
          <MessageCircle
            size={25}
            strokeWidth={2}
          />

          <span
            className="
              absolute
              right-0
              top-0

              w-4
              h-4

              rounded-full

              bg-white

              flex
              items-center
              justify-center
            "
          >
            <span
              className="
                w-2.5
                h-2.5

                rounded-full

                bg-[#1764d8]
              "
            />
          </span>

          {unreadSupportCount > 0 && (
            <span
              className="
                absolute
                -top-1
                -right-1

                min-w-5
                h-5
                px-1

                rounded-full

                bg-red-500
                border-2
                border-white

                text-white
                text-[10px]
                font-bold

                flex
                items-center
                justify-center

                leading-none

                animate-pulse

                z-20
              "
            >
              {unreadSupportCount > 99
                ? "99+"
                : unreadSupportCount}
            </span>
          )}
        </button>
      )}

      {/* Окно */}

      {open && (
        <div
          className="
  fixed z-9999
  right-3 bottom-3
  flex h-[min(680px,calc(100dvh-24px))]
  w-[calc(100vw-24px)] max-w-97.5
  flex-col overflow-hidden
  rounded-[28px]
  border border-slate-200
  bg-white
  shadow-[0_24px_80px_rgba(15,23,42,0.24)]
"
        >
          {/* HEADER */}

          <div
            className="
  relative overflow-hidden
  bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8]
  px-5 py-4 text-white
  flex items-center justify-between gap-3
"
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  w-11
                  h-11

                  rounded-full

                  bg-white/20

                  flex
                  items-center
                  justify-center
                "
              >
                <Headphones size={23} />
              </div>

              <div>
                <div
                  className="
                    font-bold
                    text-[16px]
                  "
                >
                  Поддержка
                </div>

                <div
                  className="
                    text-xs
                    text-green-50

                    flex
                    items-center
                    gap-1
                  "
                >
                  <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.7)]" />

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
      className="
        rounded-xl border border-white/20
        bg-white/10 px-3 py-2
        text-xs font-semibold text-white
        transition hover:bg-white/20
        focus:outline-none focus:ring-2 focus:ring-cyan-300
      "
    >
      Завершить
    </button>
  )}

              <button
                type="button"
                onClick={() =>
                  setOpen(false)
                }
                className="
                  w-9
                  h-9

                  rounded-full

                  hover:bg-white/15

                  flex
                  items-center
                  justify-center

                  transition
                "
              >
                <X size={21} />
              </button>
            </div>
          </div>

          {/* CONTENT */}

          <div
            className="
              flex-1
              min-h-0

              flex
              flex-col

              bg-gray-50
            "
          >
            {loading ? (
              <div
                className="
                  flex-1

                  flex
                  items-center
                  justify-center
                "
              >
                <div
                  className="
                    w-8
                    h-8

                    border-4
                    border-blue-200
                    border-t-blue-600

                    rounded-full

                    animate-spin
                  "
                />
              </div>
            ) : conversation?.status ===
              "closed" ? (
              <div
                className="
                  flex-1

                  flex
                  flex-col
                  items-center
                  justify-center

                  px-6
                  text-center

                  overflow-y-auto
                "
              >
                {ratingSent ? (
                  <>
                    <div
                      className="
                        w-20
                        h-20

                        rounded-full

                        bg-blue-50

                        flex
                        items-center
                        justify-center

                        mb-5
                      "
                    >
                      <Check
                        size={38}
                        className="text-blue-600"
                        strokeWidth={2.5}
                      />
                    </div>

                    <h3
                      className="
                        text-2xl
                        font-bold
                        text-gray-900
                      "
                    >
                      Спасибо! 💚
                    </h3>

                    <p
                      className="
                        mt-2
                        text-gray-500
                        text-sm
                        leading-6
                      "
                    >
                      Спасибо за вашу
                      оценку качества
                      обслуживания.
                    </p>

                    <div
                      className="
                        mt-5
                        text-5xl
                      "
                    >
                      {
                        ratingOptions.find(
                          (item) =>
                            item.value ===
                            selectedRating
                        )?.emoji
                      }
                    </div>

                    {ratingComment.trim() && (
                      <div
                        className="
                          mt-5
                          w-full
                          max-w-65

                          rounded-2xl

                          bg-gray-50

                          px-4
                          py-3

                          text-sm
                          text-gray-600
                          text-left
                        "
                      >
                        <div className="font-semibold text-gray-800 mb-1">
                          Ваш отзыв:
                        </div>

                        <div className="leading-5">
                          «
                          {ratingComment.trim()}
                          »
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={
                        handleNewConversation
                      }
                      className="
                        mt-7

                        w-full
                        max-w-65

                        h-12

                        rounded-xl

                        bg-[#1764d8]
                        hover:bg-blue-700

                        text-white
                        font-semibold

                        transition
                      "
                    >
                      Начать новый разговор
                    </button>
                  </>
                ) : (
                  <>
                    <div
                      className="
                        w-20
                        h-20

                        rounded-full

                        bg-blue-50

                        flex
                        items-center
                        justify-center

                        mb-5
                      "
                    >
                      <Check
                        size={38}
                        className="text-blue-600"
                        strokeWidth={2.5}
                      />
                    </div>

                    <h3
                      className="
                        text-2xl
                        font-bold
                        text-gray-900
                      "
                    >
                      Разговор завершён
                    </h3>

                    <p
                      className="
                        mt-2

                        text-gray-500
                        text-sm
                        leading-6
                      "
                    >
                      Спасибо, что
                      обратились в нашу
                      поддержку!
                    </p>

                    <div className="mt-7 w-full max-w-80">
                      <div
                        className="
                          text-sm
                          font-semibold
                          text-gray-800
                        "
                      >
                        Как вам обслуживание?
                      </div>
        <div className="mt-4 text-left">
  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
    Как прошла поддержка?
  </p>

  <div className="flex flex-wrap gap-2">
    {closingFeedbackTags.map((tag) => {
      const selected = selectedClosingTag === tag;

      return (
        <button
          key={tag}
          type="button"
          onClick={() => {
            setSelectedClosingTag(tag);
            setRatingComment(tag);
          }}
          className={`
            rounded-xl border px-3 py-2
            text-xs font-semibold transition
            ${
              selected
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
            }
          `}
        >
          {tag}
        </button>
      );
    })}
  </div>
</div>

                      {/* Оценка */}

                      <div
                        className="
                          mt-4

                          flex
                          items-center
                          justify-center
                          gap-2
                        "
                      >
                        {ratingOptions.map(
                          (item) => {
                            const selected =
                              selectedRating ===
                              item.value;

                            return (
                              <button
                                key={
                                  item.value
                                }
                                type="button"
                                onClick={() =>
                                  setSelectedRating(
                                    item.value
                                  )
                                }
                                className={`
                                  w-12
                                  h-12

                                  rounded-2xl

                                  flex
                                  items-center
                                  justify-center

                                  text-2xl

                                  transition-all
                                  duration-200

                                  ${
                                    selected
                                      ? "bg-white shadow-lg scale-125"
                                      : "bg-white/60 hover:bg-white hover:scale-110"
                                  }
                                `}
                              >
                                {item.emoji}
                              </button>
                            );
                          }
                        )}
                      </div>

                      <div
                        className="
                          h-6
                          mt-2

                          text-center
                          text-xs
                          font-medium
                          text-gray-500
                        "
                      >
                        {
                          ratingOptions.find(
                            (item) =>
                              item.value ===
                              selectedRating
                          )?.label
                        }
                      </div>

                      {/* ОТЗЫВ */}

                      <div className="mt-4 text-left">
                        <label
                          htmlFor="support-rating-comment"
                          className="
                            block
                            text-sm
                            font-medium
                            text-gray-700
                            mb-2
                          "
                        >
                          Отзыв
                          <span className="font-normal text-gray-400">
                            {" "}
                            — по желанию
                          </span>
                        </label>

                        <textarea
                          id="support-rating-comment"
                          value={ratingComment}
                          onChange={(e) =>
                            setRatingComment(
                              e.target.value.slice(
                                0,
                                1000
                              )
                            )
                          }
                          placeholder="Расскажите, что вам понравилось или что можно улучшить..."
                          rows={4}
                          maxLength={1000}
                          className="
                            w-full

                            resize-none

                            rounded-xl

                            border
                            border-gray-200

                            bg-white

                            px-3
                            py-3

                            text-sm
                            text-gray-900

                            placeholder:text-gray-400

                            outline-none

                            focus:border-blue-500
                            focus:ring-2
                            focus:ring-blue-100
                          "
                        />

                        <div
                          className="
                            mt-1
                            text-right
                            text-xs
                            text-gray-400
                          "
                        >
                          {ratingComment.length}/1000
                        </div>
                      </div>

                      {/* Отправить */}

                      <button
                        type="button"
                        disabled={
                          !selectedRating ||
                          ratingSending
                        }
                        onClick={handleRating}
                        className="
                          mt-4

                          w-full

                          h-12

                          rounded-xl

                          bg-[#1764d8]
                          hover:bg-blue-700

                          disabled:bg-gray-300
                          disabled:cursor-not-allowed

                          text-white
                          font-semibold

                          transition
                        "
                      >
                        {ratingSending
                          ? "Отправляем..."
                          : "Оставить отзыв"}
                      </button>

                      {/* Пропустить */}

                      <button
                        type="button"
                        disabled={ratingSending}
                        onClick={() =>
                          setRatingSent(true)
                        }
                        className="
                          mt-3

                          w-full

                          text-sm
                          text-gray-400

                          hover:text-gray-600

                          transition

                          disabled:opacity-50
                        "
                      >
                        Пропустить оценку
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                {/* СООБЩЕНИЯ */}

                <div
                  className="
                    flex-1
                    overflow-y-auto

                    px-4
                    py-5

                    space-y-3
                  "
                >
                  
{messages.length === 0 && (
  <div className="py-5">
    {!visitorName ? (
      <>
        {/* Приветствие */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-[#101d3b] to-[#1764d8] text-white shadow-lg shadow-blue-900/20">
          <Headphones size={30} />
        </div>

        <div className="mt-5 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            BB · Поддержка
          </p>

          <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-[#101d3b]">
            Добро пожаловать! 👋
          </h3>

          <p className="mx-auto mt-2 max-w-67.5 text-sm leading-6 text-slate-500">
            Здравствуйте! Мы готовы помочь вам
            разобраться с любым вопросом.
          </p>
        </div>

        {/* Ввод имени */}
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
            className="
              w-full rounded-2xl border border-slate-200
              bg-slate-50 px-4 py-3.5
              text-sm text-slate-900 outline-none
              transition placeholder:text-slate-400
              focus:border-blue-500 focus:bg-white
              focus:ring-4 focus:ring-blue-100
            "
          />

          {nameError && (
            <p className="text-xs font-medium text-red-600">
              {nameError}
            </p>
          )}

          <button
            type="submit"
            disabled={nameInput.trim().length < 2}
            className="
              flex w-full items-center justify-center gap-2
              rounded-2xl bg-[#101d3b] px-4 py-3.5
              text-sm font-bold text-white
              shadow-lg shadow-blue-950/15
              transition hover:bg-[#1764d8]
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-40
            "
          >
            Продолжить
            <MessageCircle size={17} />
          </button>

          <p className="text-center text-xs leading-5 text-slate-400">
            Имя поможет нам обращаться к вам лично.
          </p>
        </form>
      </>
    ) : (
      <>
        {/* Приветствие по имени */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <Headphones size={27} />
        </div>

        <h3 className="mt-4 text-center text-xl font-extrabold tracking-tight text-slate-900">
          Рады знакомству, {visitorName}! 👋
        </h3>

        <p className="mx-auto mt-2 max-w-67.5 text-center text-sm leading-6 text-slate-500">
          Чем можем помочь? Выберите тему обращения
          или напишите нам сообщение.
        </p>

        {/* Быстрые темы */}
        <div className="mt-5">
          <p className="mb-3 px-1 text-xs font-bold uppercase tracking-wider text-slate-400">
            Популярные вопросы
          </p>

          <div className="flex flex-wrap gap-2">
            {quickStartTopics.map((topic) => (
              <button
                key={topic.label}
                type="button"
                disabled={sending || loading}
                onClick={() => handleQuickStart(topic.text)}
                className="
                  rounded-xl border border-slate-200
                  bg-white px-3 py-2.5
                  text-left text-xs font-semibold text-[#101d3b]
                  shadow-sm transition-all duration-200
                  hover:-translate-y-0.5 hover:border-blue-300
                  hover:bg-blue-50 hover:text-blue-700
                  active:scale-[0.98]
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                {topic.label}
              </button>
            ))}
          </div>

          <p className="mt-3 px-1 text-xs leading-5 text-slate-400">
            Или напишите свой вопрос в поле ниже.
          </p>
        </div>
      </>
    )}
  </div>
)}

  

 


                  {messages.map(
                    (message) => {
                      const own =
                        String(
                          message.senderId?._id ||
                            message.senderId
                        ) ===
                        String(user._id);

                      return (
                        <div
                          key={message._id}
                          className={`
                            flex

                            ${
                              own
                                ? "justify-end"
                                : "justify-start"
                            }
                          `}
                        >
                          <div
                            className={`
                              max-w-[78%]

                              px-4
                              py-2.5

                              rounded-2xl

                              text-sm
                              leading-5

                              ${
                                own
                                  ? "bg-[#1764d8] text-white rounded-br-md"
                                  : "bg-white text-gray-800 shadow-sm rounded-bl-md"
                              }
                            `}
                          >
                            {message.text}

                            <div
                              className={`
                                mt-1
                                text-[10px]

                                ${
                                  own
                                    ? "text-green-100"
                                    : "text-gray-400"
                                }
                              `}
                            >
                              {new Date(
                                message.createdAt
                              ).toLocaleTimeString(
                                "ru-RU",
                                {
                                  hour: "2-digit",
                                  minute:
                                    "2-digit",
                                }
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>

                {/* INPUT */}

                <div
                  className="
                    bg-white
                    border-t
                    border-gray-100

                    p-3
                  "
                >
                  <form
                    onSubmit={handleSend}
                    className="
                      flex
                      items-end
                      gap-2
                    "
                  >
                    <textarea
                      value={text}
                      onChange={(e) =>
                        setText(
                          e.target.value
                        )
                      }
                      onKeyDown={(e) => {
                        if (
                          e.key === "Enter" &&
                          !e.shiftKey
                        ) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      rows={1}
                      placeholder="Напишите сообщение..."
                      className="
  min-h-11 max-h-25 flex-1
  resize-none rounded-2xl
  border border-slate-200
  bg-slate-50 px-4 py-3
  text-sm text-slate-800
  outline-none transition
  placeholder:text-slate-400
  focus:border-blue-400
  focus:bg-white
  focus:ring-2 focus:ring-blue-100
"
                    />

                    <button
                      type="submit"
                      disabled={
                        !text.trim() ||
                        sending
                      }
                      className="
  flex h-11 w-11 shrink-0
  items-center justify-center
  rounded-2xl
  bg-[#101d3b] text-white
  shadow-md shadow-blue-950/15
  transition-all duration-200
  hover:bg-[#1764d8]
  active:scale-95
  disabled:cursor-not-allowed
  disabled:bg-slate-300
"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>

          {/* CONFIRM MODAL */}

          {showCloseConfirm && (
            <div
              className="
                absolute
                inset-0

                bg-black/30
                backdrop-blur-sm

                flex
                items-center
                justify-center

                p-5
              "
            >
              <div
                className="
                  w-full

                  bg-white

                  rounded-3xl

                  p-6

                  shadow-2xl
                "
              >
                <div
                  className="
                    mx-auto

                    w-14
                    h-14

                    rounded-full

                    bg-blue-50

                    flex
                    items-center
                    justify-center
                  "
                >
                  <Check
                    size={27}
                    className="text-blue-600"
                  />
                </div>

                <h3
                  className="
                    mt-4

                    text-xl
                    font-bold
                    text-center
                    text-gray-900
                  "
                >
                  Завершить разговор?
                </h3>

                <p
                  className="
                    mt-2

                    text-sm
                    text-gray-500
                    text-center
                    leading-5
                  "
                >
                  После завершения вы сможете
                  оценить качество обслуживания.
                </p>

                <div
                  className="
                    mt-5

                    grid
                    grid-cols-2
                    gap-3
                  "
                >
                  <button
                    type="button"
                    onClick={() =>
                      setShowCloseConfirm(
                        false
                      )
                    }
                    className="
                      h-11

                      rounded-xl

                      bg-gray-100
                      hover:bg-gray-200

                      text-gray-700
                      font-medium

                      transition
                    "
                  >
                    Отмена
                  </button>

                  <button
                    type="button"
                    onClick={
                      handleCloseConversation
                    }
                    disabled={
                      closing ||
                      messages.length ===
                        0
                    }
                    className="
                      h-11

                      rounded-xl

                      bg-[#1764d8]
                      hover:bg-blue-700

                      disabled:bg-gray-300

                      text-white
                      font-semibold

                      transition
                    "
                  >
                    {closing
                      ? "Завершаем..."
                      : "Завершить"}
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