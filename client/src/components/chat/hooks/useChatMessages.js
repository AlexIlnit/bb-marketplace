import { useCallback, useEffect, useRef, useState } from "react";
import {
  getMessages,
  sendMessage,
  markConversationAsRead,
} from "../../../api/chatApi";
import { socket } from "../../../socket";

export default function useChatMessages({
  chatId,
  userId,
  otherUserId,
  isDealClosed,
  chatClosed,
  onChatClosed,
}) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);

  const typingTimeout = useRef(null);

  // Проверка, принадлежит ли сообщение текущему пользователю.
  const isMyMessage = useCallback(
    (message) => {
      const senderId =
        typeof message?.senderId === "object"
          ? message.senderId?._id
          : message?.senderId;

      return String(senderId || "") === String(userId || "");
    },
    [userId]
  );

  // Уведомляем Header об обновлении прочитанных сообщений.
  const notifyConversationRead = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("conversationRead", {
        detail: {
          conversationId: String(chatId),
        },
      })
    );
  }, [chatId]);

  // Отметка входящих сообщений прочитанными на сервере.
  const markAsRead = useCallback(async () => {
    if (!chatId || !userId) return;

    try {
      await markConversationAsRead(chatId);

      // Обновляем состояние сообщений в открытом чате.
      setMessages((prev) =>
        prev.map((message) => {
          if (isMyMessage(message)) return message;

          return {
            ...message,
            isRead: true,
          };
        })
      );

      notifyConversationRead();
    } catch (error) {
      console.error(
        "Ошибка отметки сообщений прочитанными:",
        error.response?.data || error.message
      );
    }
  }, [chatId, userId, isMyMessage, notifyConversationRead]);

  // Загрузка сообщений.
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setMessages([]);

      try {
        const { data } = await getMessages(chatId);

        if (cancelled) return;

        setMessages(Array.isArray(data) ? data : []);

        // getMessages на сервере уже отмечает входящие
        // сообщения прочитанными.
        notifyConversationRead();
      } catch (error) {
        if (!cancelled) {
          console.error("Ошибка загрузки сообщений:", error);
          setMessages([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [chatId, notifyConversationRead]);

  // Сброс поля при переключении диалога.
  useEffect(() => {
    setText("");
    setTyping(false);
    clearTimeout(typingTimeout.current);

    return () => {
      clearTimeout(typingTimeout.current);
    };
  }, [chatId]);

  // Новые сообщения через Socket.IO.
  useEffect(() => {
    if (!chatId) return;

    let active = true;

    const handler = async (message) => {
      if (
        String(message.conversationId) !== String(chatId)
      ) {
        return;
      }

      // Добавляем сообщение, не допуская дубликатов.
      setMessages((prev) => {
        const exists = prev.some(
          (item) => String(item._id) === String(message._id)
        );

        return exists ? prev : [...prev, message];
      });

      // Свои сообщения повторно прочитывать не нужно.
      const senderId =
        typeof message.senderId === "object"
          ? message.senderId?._id
          : message.senderId;

      const isIncoming =
        userId &&
        String(senderId || "") !== String(userId);

      if (!isIncoming) return;

      // Если входящее сообщение появилось в открытом чате,
      // сразу отмечаем его прочитанным на сервере.
      try {
        await markConversationAsRead(chatId);

        if (!active) return;

        setMessages((prev) =>
          prev.map((item) => {
            if (isMyMessage(item)) return item;

            return {
              ...item,
              isRead: true,
            };
          })
        );

        notifyConversationRead();
      } catch (error) {
        console.error(
          "Ошибка прочтения нового сообщения:",
          error.response?.data || error.message
        );
      }
    };

    socket.on("newMessage", handler);

    return () => {
      active = false;
      socket.off("newMessage", handler);
    };
  }, [
    chatId,
    userId,
    isMyMessage,
    notifyConversationRead,
  ]);

  // Прочитанные сообщения от другого участника.
  useEffect(() => {
    if (!chatId || !userId) return;

    const handler = ({ conversationId }) => {
      if (String(conversationId) !== String(chatId)) {
        return;
      }

      setMessages((prev) =>
        prev.map((message) => ({
          ...message,
          isRead: isMyMessage(message)
            ? true
            : message.isRead,
        }))
      );
    };

    socket.on("messagesRead", handler);

    return () => {
      socket.off("messagesRead", handler);
    };
  }, [chatId, userId, isMyMessage]);

  // Индикатор печати.
  useEffect(() => {
    if (!otherUserId) {
      setTyping(false);
      return;
    }

    const handler = ({ senderId, isTyping }) => {
      if (String(senderId) !== String(otherUserId)) return;

      setTyping(Boolean(isTyping));
    };

    socket.on("typing", handler);

    return () => {
      socket.off("typing", handler);
    };
  }, [otherUserId]);

  const handleTyping = useCallback(() => {
    if (!otherUserId || isDealClosed || chatClosed) return;

    socket.emit("typing", {
      receiverId: otherUserId,
      isTyping: true,
    });

    clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      socket.emit("typing", {
        receiverId: otherUserId,
        isTyping: false,
      });
    }, 700);
  }, [otherUserId, isDealClosed, chatClosed]);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimeout.current);

    if (otherUserId) {
      socket.emit("typing", {
        receiverId: otherUserId,
        isTyping: false,
      });
    }
  }, [otherUserId]);

  // Отправка сообщения.
  const handleSendMessage = useCallback(
    async (preparedText) => {
      const messageText = (
        typeof preparedText === "string" ? preparedText : text
      ).trim();

      if (
        !messageText ||
        sending ||
        !chatId ||
        !userId ||
        chatClosed ||
        isDealClosed
      ) {
        return;
      }

      setSending(true);

      try {
        const { data } = await sendMessage({
          conversationId: chatId,
          text: messageText,
          receiverId: otherUserId,
        });

        if (data?._id) {
          setMessages((prev) => {
            const exists = prev.some(
              (message) => String(message._id) === String(data._id)
            );

            return exists ? prev : [...prev, data];
          });
        }

        setText("");
        stopTyping();
      } catch (error) {
        const errorData = error?.response?.data;

        if (
          errorData?.code === "CHAT_CLOSED" ||
          errorData?.code === "DEAL_CLOSED"
        ) {
          onChatClosed?.();
          setText("");
          return;
        }

        console.error(
          "Ошибка отправки сообщения:",
          errorData || error
        );

        alert(
          errorData?.message ||
            "Не удалось отправить сообщение. Попробуйте ещё раз."
        );
      } finally {
        setSending(false);
      }
    },
    [
      text,
      sending,
      chatId,
      userId,
      otherUserId,
      chatClosed,
      isDealClosed,
      stopTyping,
      onChatClosed,
    ]
  );

  return {
    messages,
    setMessages,
    text,
    setText,
    loading,
    sending,
    typing,
    handleTyping,
    handleSendMessage,
  };
}
