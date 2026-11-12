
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
        // Обновляем последнее сообщение и счётчик непрочитанных.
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

        loadOperatorConversations();
      }

      if (isCurrentConversation) {
        setMessages((previous) => {
          if (
            previous.some(
              (item) => getId(item) === getId(message)
            )
          ) {
            return previous;
          }

          return [...previous, message];
        });

        if (isIncoming) {
          try {
            await markConversationAsRead(incomingConversationId);
          } catch (error) {
            console.error(
              "Ошибка отметки сообщения прочитанным:",
              error
            );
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

  const current = isSupportStaff
    ? selectedSupportConversation
    : conversation;

  if (getId(current) === closedId) {
    setMessages([]);
    setShowCloseConfirm(false);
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

    const handleConversationDeleted = (payload) => {
      const deletedId = getId(payload?.conversationId);

      if (!deletedId) return;

      setSupportConversations((previous) =>
        previous.filter((item) => getId(item) !== deletedId)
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
    };

    socket.on("supportConversationClaimed", handleSupportConversationClaimed);
    socket.on("newMessage", handleNewMessage);
    socket.on("supportConversationClosed", handleConversationClosed);
    socket.on("conversationDeleted", handleConversationDeleted);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("supportConversationClosed", handleConversationClosed);
      socket.off(
        "supportConversationClaimed",
        handleSupportConversationClaimed
      );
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
}
