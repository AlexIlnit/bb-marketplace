import { useCallback, useEffect, useRef, useState } from "react";

import {
  getMessages,
  sendMessage,
  markConversationAsRead,
} from "../../../api/chatApi";

import { uploadImage } from "../../../api/uploadApi";
import { socket } from "../../../socket";

export default function useChatMessages({
  chatId,
  userId,
  otherUserId,
  isDealClosed,
  chatClosed,
  onChatClosed,
  selectedImages = [],
  onImagesChange,
}) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);

  const typingTimeout = useRef(null);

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

  const notifyConversationRead = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("conversationRead", {
        detail: {
          conversationId: String(chatId),
        },
      })
    );
  }, [chatId]);

  const markAsRead = useCallback(async () => {
    if (!chatId || !userId) return;

    try {
      await markConversationAsRead(chatId);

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

  useEffect(() => {
    setText("");
    setTyping(false);
    clearTimeout(typingTimeout.current);

    return () => {
      clearTimeout(typingTimeout.current);
    };
  }, [chatId]);

  // Очистка выбранных фотографий при переключении диалога.
  useEffect(() => {
    onImagesChange?.([]);

    return () => {
      clearTimeout(typingTimeout.current);
    };
  }, [chatId]);

  useEffect(() => {
    if (!chatId) return;

    let active = true;

    const handler = async (message) => {
      if (
        String(message.conversationId) !== String(chatId)
      ) {
        return;
      }

      setMessages((prev) => {
        const exists = prev.some(
          (item) => String(item._id) === String(message._id)
        );

        return exists ? prev : [...prev, message];
      });

      const senderId =
        typeof message.senderId === "object"
          ? message.senderId?._id
          : message.senderId;

      const isIncoming =
        userId &&
        String(senderId || "") !== String(userId);

      if (!isIncoming) return;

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

  // Получение URL загруженной фотографии.
  const getUploadedImageUrl = (response) => {
    const data = response?.data;

    return (
      data?.url ||
      data?.imageUrl ||
      data?.secure_url ||
      data?.data?.url ||
      data?.data?.imageUrl ||
      data?.result?.url ||
      null
    );
  };

  // Отправка текста и фотографий.
  const handleSendMessage = useCallback(
    async (preparedText) => {
      const messageText = (
        typeof preparedText === "string" ? preparedText : text
      ).trim();

      const images = selectedImages || [];

      if (
        (!messageText && images.length === 0) ||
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
        // Сначала загружаем фотографии.
        const imageUrls = [];

        for (const image of images) {
          const file = image.file || image;

          const response = await uploadImage(file);
          const url = getUploadedImageUrl(response);

          if (!url) {
            throw new Error(
              "Сервер не вернул ссылку на загруженную фотографию."
            );
          }

          imageUrls.push(url);
        }

        // Отправляем сообщение вместе с URL фотографий.
        const { data } = await sendMessage({
          conversationId: chatId,
          text: messageText,
          receiverId: otherUserId,
          images: imageUrls,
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

        // Удаляем превью после успешной отправки.
        images.forEach((image) => {
          if (image.preview) {
            URL.revokeObjectURL(image.preview);
          }
        });

        onImagesChange?.([]);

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
            error.message ||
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
      selectedImages,
      onImagesChange,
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