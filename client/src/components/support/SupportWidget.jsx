import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  MessageCircle,
  X,
  Send,
  User,
  Minus,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";

import {
  getOrCreateAdminConversation,
  getMessages,
  sendMessage,
} from "../../api/chatApi";

import { socket } from "../../socket";

export default function SupportWidget() {
  const user = useAuthStore((state) => state.user);

  const [open, setOpen] = useState(false);
  const [conversation, setConversation] =
    useState(null);

  const [messages, setMessages] =
    useState([]);

  const [text, setText] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [sending, setSending] =
    useState(false);

  const [typing, setTyping] =
    useState(false);

  const [unread, setUnread] =
    useState(0);

  const messagesRef = useRef(null);
  const typingTimeout =
    useRef(null);

  // =====================================
  // ОПЕРАТОР
  // =====================================

  const operator =
    conversation?.otherUser;

  const conversationId =
    conversation?._id;

  const operatorId =
    operator?._id;

  // =====================================
  // ОТКРЫТЬ ПОДДЕРЖКУ
  // =====================================

  const openSupport = async () => {
    if (!user?._id) {
      alert(
        "Войдите в аккаунт, чтобы обратиться в поддержку"
      );

      return;
    }

    setOpen(true);

    if (conversationId) {
      return;
    }

    try {
      setLoading(true);

      const { data } =
        await getOrCreateAdminConversation();

      setConversation({
        ...data,
        otherUser:
          data.members?.find(
            (member) =>
              String(member._id) !==
              String(user._id)
          ) || null,
        isAdminChat: true,
      });

      const messagesResponse =
        await getMessages(data._id);

      setMessages(
        messagesResponse.data || []
      );

      setUnread(0);
    } catch (error) {
      console.error(
        "Ошибка открытия поддержки:",
        error?.response?.data || error
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // SCROLL
  // =====================================

  useEffect(() => {
    if (!open) return;

    requestAnimationFrame(() => {
      if (messagesRef.current) {
        messagesRef.current.scrollTop =
          messagesRef.current.scrollHeight;
      }
    });
  }, [
    messages,
    typing,
    open,
  ]);

  // =====================================
  // SOCKET — НОВОЕ СООБЩЕНИЕ
  // =====================================

  useEffect(() => {
    const handleNewMessage =
      (message) => {
        if (!conversationId) {
          return;
        }

        if (
          String(
            message.conversationId
          ) !==
          String(conversationId)
        ) {
          return;
        }

        setMessages((prev) => {
          const exists =
            prev.some(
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

        const senderId =
          typeof message.senderId ===
          "object"
            ? message.senderId?._id
            : message.senderId;

        if (
          String(senderId) !==
          String(user?._id)
        ) {
          if (!open) {
            setUnread(
              (prev) => prev + 1
            );
          }
        }
      };

    socket.on(
      "newMessage",
      handleNewMessage
    );

    return () => {
      socket.off(
        "newMessage",
        handleNewMessage
      );
    };
  }, [
    conversationId,
    user?._id,
    open,
  ]);

  // =====================================
  // SOCKET — TYPING
  // =====================================

  useEffect(() => {
    if (!operatorId) {
      return;
    }

    const handleTyping = ({
      senderId,
      isTyping,
    }) => {
      if (
        String(senderId) !==
        String(operatorId)
      ) {
        return;
      }

      setTyping(isTyping);
    };

    socket.on(
      "typing",
      handleTyping
    );

    return () => {
      socket.off(
        "typing",
        handleTyping
      );
    };
  }, [operatorId]);

  // =====================================
  // TYPING
  // =====================================

  const handleTypingInput = (
    event
  ) => {
    const value =
      event.target.value;

    setText(value);

    if (!operatorId) {
      return;
    }

    socket.emit("typing", {
      receiverId: operatorId,
      isTyping: true,
    });

    clearTimeout(
      typingTimeout.current
    );

    typingTimeout.current =
      setTimeout(() => {
        socket.emit(
          "typing",
          {
            receiverId:
              operatorId,
            isTyping: false,
          }
        );
      }, 700);
  };

  // =====================================
  // ОТПРАВКА
  // =====================================

  const handleSend = async () => {
    const value =
      text.trim();

    if (
      !value ||
      sending ||
      !conversationId ||
      !operatorId
    ) {
      return;
    }

    try {
      setSending(true);

      const { data } =
        await sendMessage({
          conversationId,
          text: value,
          receiverId:
            operatorId,
        });

      if (data) {
        setMessages((prev) => {
          const exists =
            prev.some(
              (message) =>
                String(
                  message._id
                ) ===
                String(data._id)
            );

          if (exists) {
            return prev;
          }

          return [
            ...prev,
            data,
          ];
        });
      }

      setText("");

      socket.emit(
        "typing",
        {
          receiverId:
            operatorId,
          isTyping: false,
        }
      );
    } catch (error) {
      console.error(
        "Ошибка отправки сообщения:",
        error?.response?.data ||
          error
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================
  // ENTER
  // =====================================

  const handleKeyDown = (
    event
  ) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      handleSend();
    }
  };

  // =====================================
  // ЗАКРЫТИЕ
  // =====================================

  const closeWidget = () => {
    setOpen(false);
  };

  // =====================================
  // НЕАВТОРИЗОВАН
  // =====================================

  if (!user) {
    return null;
  }

  // =====================================
  // WIDGET
  // =====================================

  return (
    <>
      {/* =================================
          WINDOW
      ================================= */}

      {open && (
        <div
          className="
            fixed
            z-9999
            right-4
            bottom-20
            w-[calc(100vw-32px)]
            sm:w-97.5
            h-[min(620px,calc(100vh-110px))]
            bg-white
            rounded-2xl
            shadow-2xl
            border
            border-gray-200
            overflow-hidden
            flex
            flex-col
          "
        >
          {/* HEADER */}

          <div
            className="
              shrink-0
              bg-green-600
              text-white
              px-4
              py-3
              flex
              items-center
              gap-3
            "
          >
            {/* AVATAR */}

            <div
              className="
                w-10
                h-10
                rounded-full
                bg-white/20
                overflow-hidden
                flex
                items-center
                justify-center
                shrink-0
              "
            >
              {operator?.avatar ? (
                <img
                  src={
                    operator.avatar
                  }
                  alt=""
                  className="
                    w-full
                    h-full
                    object-cover
                  "
                />
              ) : (
                <User size={20} />
              )}
            </div>

            {/* INFO */}

            <div className="min-w-0 flex-1">
              <div className="font-semibold">
                Поддержка BB
              </div>

              <div
                className="
                  text-xs
                  text-green-100
                  flex
                  items-center
                  gap-1
                "
              >
                <span
                  className="
                    w-1.5
                    h-1.5
                    rounded-full
                    bg-green-300
                  "
                />

                {operator?.name ||
                  "Оператор"}
              </div>
            </div>

            {/* CLOSE */}

            <button
              type="button"
              onClick={closeWidget}
              className="
                w-8
                h-8
                rounded-full
                flex
                items-center
                justify-center
                hover:bg-white/10
                transition
              "
            >
              <X size={19} />
            </button>
          </div>

          {/* MESSAGES */}

          <div
            ref={messagesRef}
            className="
              flex-1
              overflow-y-auto
              bg-[#f6f7f8]
              px-3
              py-4
            "
          >
            {loading ? (
              <div
                className="
                  h-full
                  flex
                  items-center
                  justify-center
                  text-sm
                  text-gray-400
                "
              >
                Загрузка...
              </div>
            ) : messages.length ===
              0 ? (
              <div
                className="
                  h-full
                  flex
                  flex-col
                  items-center
                  justify-center
                  text-center
                  px-6
                "
              >
                <div
                  className="
                    w-14
                    h-14
                    rounded-full
                    bg-green-100
                    text-green-600
                    flex
                    items-center
                    justify-center
                    mb-3
                  "
                >
                  <MessageCircle
                    size={26}
                  />
                </div>

                <div
                  className="
                    font-semibold
                    text-gray-800
                  "
                >
                  Здравствуйте! 👋
                </div>

                <p
                  className="
                    text-sm
                    text-gray-500
                    mt-1
                  "
                >
                  Напишите нам, если
                  у вас возникли
                  вопросы.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {messages.map(
                  (message) => {
                    const senderId =
                      typeof message.senderId ===
                      "object"
                        ? message.senderId?._id
                        : message.senderId;

                    const isMe =
                      String(
                        senderId
                      ) ===
                      String(
                        user._id
                      );

                    return (
                      <div
                        key={
                          message._id
                        }
                        className={`
                          flex
                          ${
                            isMe
                              ? "justify-end"
                              : "justify-start"
                          }
                        `}
                      >
                        <div
                          className={`
                            max-w-[82%]
                            px-3
                            py-2
                            rounded-2xl
                            text-sm
                            ${
                              isMe
                                ? "bg-green-600 text-white rounded-br-md"
                                : "bg-white text-gray-800 border border-gray-100 rounded-bl-md"
                            }
                          `}
                        >
                          <div className="whitespace-pre-wrap wrap-break-word">
                            {
                              message.text
                            }
                          </div>

                          <div
                            className={`
                              text-[10px]
                              mt-1
                              text-right
                              ${
                                isMe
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
                                hour:
                                  "2-digit",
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

                {typing && (
                  <div
                    className="
                      inline-flex
                      bg-white
                      border
                      border-gray-100
                      rounded-2xl
                      rounded-bl-md
                      px-3
                      py-2
                      text-xs
                      text-gray-400
                    "
                  >
                    Оператор печатает...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* INPUT */}

          <div
            className="
              shrink-0
              bg-white
              border-t
              border-gray-200
              p-3
            "
          >
            <div
              className="
                flex
                items-end
                gap-2
              "
            >
              <textarea
                value={text}
                onChange={
                  handleTypingInput
                }
                onKeyDown={
                  handleKeyDown
                }
                rows={1}
                placeholder="Напишите сообщение..."
                className="
                  flex-1
                  resize-none
                  min-h-10
                  max-h-28
                  rounded-xl
                  border
                  border-gray-200
                  bg-gray-50
                  px-3
                  py-2.5
                  text-sm
                  outline-none
                  focus:border-green-500
                  focus:bg-white
                "
              />

              <button
                type="button"
                onClick={
                  handleSend
                }
                disabled={
                  !text.trim() ||
                  sending
                }
                className="
                  w-10
                  h-10
                  shrink-0
                  rounded-xl
                  bg-green-600
                  hover:bg-green-700
                  disabled:bg-gray-200
                  text-white
                  flex
                  items-center
                  justify-center
                  transition
                "
              >
                <Send size={17} />
              </button>
            </div>

            <div
              className="
                text-[10px]
                text-gray-400
                mt-1
                px-1
              "
            >
              Enter — отправить ·
              Shift + Enter — новая строка
            </div>
          </div>
        </div>
      )}

      {/* =================================
          FLOATING BUTTON
      ================================= */}

      {!open && (
        <button
          type="button"
          onClick={
            openSupport
          }
          aria-label="Открыть поддержку"
          className="
            fixed
            z-9998
            right-5
            bottom-5
            w-14
            h-14
            rounded-full
            bg-green-600
            hover:bg-green-700
            text-white
            shadow-xl
            flex
            items-center
            justify-center
            transition
            hover:scale-105
            active:scale-95
          "
        >
          <MessageCircle
            size={25}
          />

          {unread > 0 && (
            <span
              className="
                absolute
                -right-1
                -top-1
                min-w-5
                h-5
                px-1
                rounded-full
                bg-red-500
                text-white
                text-[10px]
                font-bold
                flex
                items-center
                justify-center
                border-2
                border-white
              "
            >
              {unread > 9
                ? "9+"
                : unread}
            </span>
          )}
        </button>
      )}
    </>
  );
}