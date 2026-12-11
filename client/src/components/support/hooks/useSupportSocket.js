
import { useEffect } from "react";

import { socket } from "../../../socket";
import { markConversationAsRead } from "../../../api/chatApi";

import {
  getId,
  getMessageSenderId,
} from "../utils/supportHelpers";

export default function useSupportSocket({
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
}) {
  useEffect(() => {
    if (!socket || !user?._id) return;

    let cancelled = false;

    const currentUserId = getId(user);

    const handleNewMessage = async (message) => {
      if (!message?.conversationId) return;

      const incomingConversationId = getId(
        message.conversationId
      );

      const senderId = getMessageSenderId(message);

      if (!incomingConversationId) return;

      const current = isSupportStaff
        ? selectedSupportConversation
        : conversation;

      const currentId = getId(current);

      const isIncoming =
        Boolean(senderId) && senderId !== currentUserId;

      const isCurrentConversation =
        open && currentId === incomingConversationId;

      // ==========================================
      // ОПЕРАТОР
      // ==========================================

      if (isSupportStaff) {
        if (isIncoming && !isCurrentConversation) {
          setSupportConversations((previous) =>
            previous.map((item) =>
              getId(item) === incomingConversationId
                ? {
                    ...item,
                    lastMessage: message,
                    unreadCount:
                      Number(item.unreadCount || 0) + 1,
                  }
                : item
            )
          );
        }

        loadOperatorConversations();
      }

      // ==========================================
      // ОТКРЫТЫЙ ДИАЛОГ
      // ==========================================

      if (isCurrentConversation) {
        setMessages((previous) => {
          const messageId = getId(message);

          if (
            messageId &&
            previous.some(
              (item) => getId(item) === messageId
            )
          ) {
            return previous;
          }

          return [...previous, message];
        });

        if (isIncoming) {
          try {
            await markConversationAsRead(
              incomingConversationId
            );

            if (!cancelled && !isSupportStaff) {
              setUnreadSupportCount(0);
            }
          } catch (error) {
            console.error(
              "Ошибка отметки сообщения прочитанным:",
              error
            );
          }
        }

        return;
      }

      // ==========================================
      // АВТОРИЗОВАННЫЙ КЛИЕНТ: ОКНО ЗАКРЫТО
      // ==========================================

      if (!isSupportStaff && isIncoming) {
        // Не отмечаем сообщение прочитанным.
        // Только обновляем серверный счётчик.
        loadSupportUnreadCount();
      }
    };

    // ==========================================
    // ОБРАЩЕНИЕ ЗАВЕРШЕНО
    // ==========================================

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

      const current = isSupportStaff
        ? selectedSupportConversation
        : conversation;

      if (getId(current) === closedId) {
        // Не очищаем историю при завершении обращения.
        setShowCloseConfirm(false);
      }

      if (isSupportStaff) {
        loadOperatorConversations();
      } else {
        loadSupportUnreadCount();
      }
    };

    // ==========================================
    // ОБРАЩЕНИЕ ЗАКРЕПЛЕНО ЗА ОПЕРАТОРОМ
    // ==========================================

    const handleSupportConversationClaimed = (payload) => {
      const claimedId = getId(payload?.conversationId);

      if (!claimedId) return;

      const claimedBy = payload?.claimedBy || null;

      setSupportConversations((previous) =>
        previous.map((item) =>
          getId(item) === claimedId
            ? { ...item, supportClaimedBy: claimedBy }
            : item
        )
      );

      setSelectedSupportConversation((previous) =>
        previous && getId(previous) === claimedId
          ? { ...previous, supportClaimedBy: claimedBy }
          : previous
      );

      setConversation((previous) =>
        previous && getId(previous) === claimedId
          ? { ...previous, supportClaimedBy: claimedBy }
          : previous
      );

      if (isSupportStaff) {
        loadOperatorConversations();
      }
    };

    // ==========================================
    // ОБРАЩЕНИЕ УДАЛЕНО
    // ==========================================

    const handleConversationDeleted = (payload) => {
      const deletedId = getId(payload?.conversationId);

      if (!deletedId) return;

      setSupportConversations((previous) =>
        previous.filter(
          (item) => getId(item) !== deletedId
        )
      );

      const selectedId = getId(selectedSupportConversation);
      const conversationId = getId(conversation);

      if (selectedId === deletedId) {
        setSelectedSupportConversation(null);
      }

      if (conversationId === deletedId) {
        setConversation(null);
      }

      if (
        selectedId === deletedId ||
        conversationId === deletedId
      ) {
        setMessages([]);
      }

      if (!isSupportStaff) {
        loadSupportUnreadCount();
      }
    };

    socket.on(
      "supportConversationClaimed",
      handleSupportConversationClaimed
    );

    socket.on("newMessage", handleNewMessage);

    socket.on(
      "supportConversationClosed",
      handleConversationClosed
    );

    socket.on(
      "conversationDeleted",
      handleConversationDeleted
    );

    return () => {
      cancelled = true;

      socket.off(
        "newMessage",
        handleNewMessage
      );

      socket.off(
        "supportConversationClosed",
        handleConversationClosed
      );

      socket.off(
        "supportConversationClaimed",
        handleSupportConversationClaimed
      );

      socket.off(
        "conversationDeleted",
        handleConversationDeleted
      );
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
}
