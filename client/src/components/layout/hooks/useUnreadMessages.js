
import { useEffect, useState } from "react";
import { getConversations } from "../../../api/chatApi";
import { socket } from "../../../socket";

export default function useUnreadMessages(user) {
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    if (!user?._id) {
      setUnreadMessagesCount(0);
      return;
    }

    let cancelled = false;
    let requestId = 0;

    const updateUnreadCount = async () => {
      const currentRequest = ++requestId;

      try {
        const response = await getConversations();

        if (cancelled || currentRequest !== requestId) return;

        const conversations = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.conversations)
            ? response.data.conversations
            : [];

        const isSupportStaff =
          user.role === "admin" || user.isSupport === true;

        const totalUnread = conversations.reduce(
          (total, conversation) => {
            const isSupportChat =
              conversation.isSupportChat === true ||
              conversation.isAdminChat === true ||
              (!conversation.listing &&
                Boolean(conversation.supportAgent));

            if (!isSupportStaff && isSupportChat) {
              return total;
            }

            return (
              total +
              Math.max(0, Number(conversation.unreadCount) || 0)
            );
          },
          0
        );

        setUnreadMessagesCount(totalUnread);
      } catch (error) {
        if (!cancelled && currentRequest === requestId) {
          console.error(
            "Ошибка загрузки непрочитанных сообщений:",
            error.response?.data || error.message
          );
        }
      }
    };

    const handleNewMessage = () => updateUnreadCount();
    const handleMessagesRead = () => updateUnreadCount();
    const handleConversationRead = () => updateUnreadCount();

    updateUnreadCount();

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesRead", handleMessagesRead);

    window.addEventListener(
      "conversationRead",
      handleConversationRead
    );

    const intervalId = setInterval(updateUnreadCount, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);

      socket.off("newMessage", handleNewMessage);
      socket.off("messagesRead", handleMessagesRead);

      window.removeEventListener(
        "conversationRead",
        handleConversationRead
      );
    };
  }, [user?._id, user?.role, user?.isSupport]);

  return unreadMessagesCount;
}
