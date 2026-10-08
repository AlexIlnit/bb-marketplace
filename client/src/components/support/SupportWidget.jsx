import { useEffect, useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Check,
  Headphones,
  ChevronLeft,
  Star,
} from "lucide-react";

import {
  getOrCreateAdminConversation,
  getConversations,
  getMessages,
  sendMessage,
  closeSupportConversation,
  rateSupportConversation,
} from "../../api/chatApi";

import { useAuthStore } from "../../store/authStore";

// ВАЖНО:
// здесь должен использоваться твой существующий socket,
// а не создаваться новый Socket.io connection.
//
// Если у тебя socket экспортируется иначе,
// просто поменяй этот import.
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


export default function SupportChatWidget() {
  const { user } = useAuthStore();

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


  // ----------------------------------------
  // Загрузка support-чата
  // ----------------------------------------

  const loadConversation = async () => {
    try {
      setLoading(true);

      const response =
        await getOrCreateAdminConversation();

      const conv = response.data;

      setConversation(conv);

      setSelectedRating(
        conv.supportRating || null
      );

      setRatingSent(
        Boolean(conv.supportRating)
      );

      if (conv.status === "closed") {
        setMessages([]);
      } else {
        const messagesResponse =
          await getMessages(conv._id);

        setMessages(messagesResponse.data || []);
      }
    } catch (error) {
      console.error(
        "Ошибка загрузки поддержки:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

const loadSupportUnreadCount = async () => {
  try {
    if (!user) return;

    const response = await getConversations();

    const conversations = response.data || [];

    const supportUnread = conversations
      .filter((conversation) => conversation.isSupportChat)
      .reduce(
        (total, conversation) =>
          total + Number(conversation.unreadCount || 0),
        0
      );

    setUnreadSupportCount(supportUnread);
  } catch (error) {
    console.error(
      "Ошибка загрузки непрочитанных сообщений поддержки:",
      error
    );
  }
};

useEffect(() => {
  if (!user) {
    setUnreadSupportCount(0);
    return;
  }

  loadSupportUnreadCount();
}, [user]);

  // ----------------------------------------
  // Открытие
  // ----------------------------------------

 useEffect(() => {
  if (!open || !user) return;

  setUnreadSupportCount(0);

  loadConversation();
}, [open, user]);


  // ----------------------------------------
  // Socket
  // ----------------------------------------

useEffect(() => {
  if (!socket || !user) return;

  const handleNewMessage = (message) => {
    const conversationId = String(
      message.conversationId
    );

    const currentConversationId =
      conversation?._id
        ? String(conversation._id)
        : null;

    const senderId = String(
      message.senderId?._id ||
      message.senderId
    );

    const isOwnMessage =
      senderId === String(user._id);

    // Если это не чат поддержки,
    // ничего не делаем
    if (
      currentConversationId &&
      conversationId !== currentConversationId
    ) {
      return;
    }

    // Сообщение поддержки,
    // когда виджет закрыт
    if (!isOwnMessage && !open) {
      setUnreadSupportCount((count) => count + 1);
    }

    // Если чат открыт — добавляем сообщение
    if (
      currentConversationId &&
      conversationId === currentConversationId
    ) {
      setMessages((prev) => {
        const exists = prev.some(
          (item) =>
            String(item._id) ===
            String(message._id)
        );

        if (exists) return prev;

        return [...prev, message];
      });
    }
  };

  const handleConversationClosed = ({
    conversationId,
  }) => {
    if (!conversation?._id) return;

    if (
      String(conversationId) !==
      String(conversation._id)
    ) {
      return;
    }

    setConversation((prev) => ({
      ...prev,
      status: "closed",
      closedAt: new Date(),
    }));

    setMessages([]);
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
}, [conversation?._id, open, user]);

  // ----------------------------------------
  // Отправка сообщения
  // ----------------------------------------

  const handleSend = async (e) => {
    e?.preventDefault();

    const value = text.trim();

    if (!value || sending) return;

    if (!conversation) return;

    if (conversation.status === "closed") {
      return;
    }

    try {
      setSending(true);

      const response = await sendMessage({
        conversationId:
          conversation._id,
        text: value,
      });

      setMessages((prev) => [
        ...prev,
        response.data,
      ]);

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


  // ----------------------------------------
  // Завершение разговора
  // ----------------------------------------

  const handleCloseConversation = async () => {
    if (!conversation || closing) return;

    try {
      setClosing(true);

      const response =
        await closeSupportConversation(
          conversation._id
        );

      setConversation(response.data);

      setMessages([]);

      setShowCloseConfirm(false);

      setSelectedRating(null);

      setRatingSent(false);
    } catch (error) {
      console.error(
        "Ошибка завершения разговора:",
        error
      );
    } finally {
      setClosing(false);
    }
  };


  // ----------------------------------------
  // Оценка
  // ----------------------------------------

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

      await rateSupportConversation(
        conversation._id,
        selectedRating
      );

      setRatingSent(true);

      setConversation((prev) => ({
        ...prev,
        supportRating:
          selectedRating,
      }));
    } catch (error) {
      console.error(
        "Ошибка отправки оценки:",
        error
      );
    } finally {
      setRatingSending(false);
    }
  };


  // ----------------------------------------
  // Новый разговор
  // ----------------------------------------

  const handleNewConversation = async () => {
    try {
      setLoading(true);

      setMessages([]);

      setSelectedRating(null);

      setRatingSent(false);

      const response =
        await getOrCreateAdminConversation();

      setConversation(response.data);
    } catch (error) {
      console.error(
        "Ошибка создания нового разговора:",
        error
      );
    } finally {
      setLoading(false);
    }
  };


  // ----------------------------------------
  // Гость
  // ----------------------------------------

  if (!user) {
    return null;
  }


  // ----------------------------------------
  // UI
  // ----------------------------------------

  return (
    <>
      {/* Кнопка поддержки */}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="
            fixed
            right-5
            bottom-5
            z-9999

            w-16
            h-16

            rounded-full

            bg-green-500
            hover:bg-green-600

            text-white

            shadow-[0_8px_30px_rgba(34,197,94,0.35)]

            flex
            items-center
            justify-center

            transition-all
            duration-300

            hover:scale-105
            active:scale-95
          "
        >
          <MessageCircle
            size={30}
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
                bg-green-500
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
            fixed
            z-9999

            right-5
            bottom-5

            w-95
            max-w-[calc(100vw-24px)]

            h-155
            max-h-[calc(100vh-30px)]

            bg-white

            rounded-3xl

            shadow-[0_20px_70px_rgba(0,0,0,0.18)]

            overflow-hidden

            flex
            flex-col

            border
            border-gray-100
          "
        >

          {/* HEADER */}

          <div
            className="
              bg-green-500
              text-white

              px-5
              py-4

              flex
              items-center
              justify-between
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
                <Headphones
                  size={23}
                />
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
                  <span
                    className="
                      w-2
                      h-2
                      rounded-full
                      bg-white
                    "
                  />

                  Мы на связи
                </div>
              </div>

            </div>


            <button
              type="button"
              onClick={() => setOpen(false)}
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
                    border-green-200
                    border-t-green-500

                    rounded-full

                    animate-spin
                  "
                />
              </div>

            ) : conversation?.status ===
              "closed" ? (

              /* --------------------------------
                 ЗАКРЫТЫЙ РАЗГОВОР
              -------------------------------- */

              <div
                className="
                  flex-1

                  flex
                  flex-col
                  items-center
                  justify-center

                  px-6
                  text-center
                "
              >

                {ratingSent ? (

                  <>
                    <div
                      className="
                        w-20
                        h-20

                        rounded-full

                        bg-green-100

                        flex
                        items-center
                        justify-center

                        mb-5
                      "
                    >
                      <Check
                        size={38}
                        className="
                          text-green-500
                        "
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
                      Спасибо за вашу оценку
                      качества обслуживания.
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

                        bg-green-500
                        hover:bg-green-600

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

                        bg-green-100

                        flex
                        items-center
                        justify-center

                        mb-5
                      "
                    >
                      <Check
                        size={38}
                        className="
                          text-green-500
                        "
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
                      Спасибо, что обратились
                      в нашу поддержку!
                    </p>


                    <div className="mt-7">

                      <div
                        className="
                          text-sm
                          font-semibold
                          text-gray-800
                        "
                      >
                        Как вам обслуживание?
                      </div>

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
                                key={item.value}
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

                    </div>


                    <button
                      type="button"
                      disabled={
                        !selectedRating ||
                        ratingSending
                      }
                      onClick={handleRating}
                      className="
                        mt-5

                        w-full
                        max-w-65

                        h-12

                        rounded-xl

                        bg-green-500
                        hover:bg-green-600

                        disabled:bg-gray-300
                        disabled:cursor-not-allowed

                        text-white
                        font-semibold

                        transition
                      "
                    >
                      {ratingSending
                        ? "Отправляем..."
                        : "Оценить обслуживание"}
                    </button>


                    <button
                      type="button"
                      onClick={() =>
                        setRatingSent(true)
                      }
                      className="
                        mt-3

                        text-sm
                        text-gray-400
                        hover:text-gray-600

                        transition
                      "
                    >
                      Пропустить оценку
                    </button>

                  </>
                )}

              </div>

            ) : (

              /* --------------------------------
                 АКТИВНЫЙ ЧАТ
              -------------------------------- */

              <>
                <div
                  className="
                    flex-1
                    overflow-y-auto

                    px-4
                    py-5

                    space-y-3
                  "
                >

                  {/* Приветствие */}

                  {messages.length === 0 && (
                    <div
                      className="
                        text-center
                        py-6
                      "
                    >

                      <div
                        className="
                          mx-auto

                          w-14
                          h-14

                          rounded-full

                          bg-green-100

                          flex
                          items-center
                          justify-center
                        "
                      >
                        <Headphones
                          size={26}
                          className="
                            text-green-500
                          "
                        />
                      </div>

                      <div
                        className="
                          mt-3

                          font-bold
                          text-gray-800
                        "
                      >
                        Здравствуйте! 👋
                      </div>

                      <div
                        className="
                          mt-1

                          text-sm
                          text-gray-500
                        "
                      >
                        Чем мы можем вам помочь?
                      </div>

                    </div>
                  )}


                  {messages.map((message) => {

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
                                ? "bg-green-500 text-white rounded-br-md"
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
                                minute: "2-digit",
                              }
                            )}
                          </div>

                        </div>

                      </div>
                    );
                  })}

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
                        setText(e.target.value)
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
                        flex-1

                        resize-none

                        min-h-11
                        max-h-25

                        rounded-2xl

                        bg-gray-100

                        px-4
                        py-3

                        text-sm

                        outline-none

                        focus:ring-2
                        focus:ring-green-100
                      "
                    />

                    <button
                      type="submit"
                      disabled={
                        !text.trim() ||
                        sending
                      }
                      className="
                        w-11
                        h-11

                        shrink-0

                        rounded-full

                        bg-green-500
                        hover:bg-green-600

                        disabled:bg-gray-300

                        text-white

                        flex
                        items-center
                        justify-center

                        transition
                      "
                    >
                      <Send size={18} />
                    </button>

                  </form>


                  {/* Завершение */}

                  <button
                    type="button"
                    onClick={() =>
                      setShowCloseConfirm(true)
                    }
                    className="
                      mt-2

                      w-full

                      text-xs
                      text-gray-400

                      hover:text-gray-600

                      transition
                    "
                  >
                    Завершить разговор
                  </button>

                </div>

              </>
            )}

          </div>


          {/* --------------------------------
              CONFIRM MODAL
          -------------------------------- */}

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

                    bg-green-100

                    flex
                    items-center
                    justify-center
                  "
                >
                  <Check
                    size={27}
                    className="
                      text-green-500
                    "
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
                      setShowCloseConfirm(false)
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
                    disabled={closing}
                    className="
                      h-11

                      rounded-xl

                      bg-green-500
                      hover:bg-green-600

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