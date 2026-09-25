import { useEffect, useState } from "react";
import ConversationsList from "../Chat/ConversationsList";
import ChatRoom from "../Chat/ChatRoom";
import ChatLayout from "../../layouts/ChatLayout";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

export default function MessagesPage() {
  const location = useLocation();

  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);

  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const siteName =
    settings?.siteName?.trim() || "BB";

  // Если открыли конкретный чат с другой страницы
  useEffect(() => {
    if (location.state?.conversationId) {
      setSelectedChat(location.state.conversationId);
      setSelectedConversation(null);
    }
  }, [location.state]);

  const handleSelectChat = (conversation) => {
    if (!conversation?._id) return;

    setSelectedChat(conversation._id);
    setSelectedConversation(conversation);
  };

  const handleBackToList = () => {
    setSelectedChat(null);
    setSelectedConversation(null);
  };

  return (
    <ChatLayout>
      <Helmet>
        <title>
          {`Сообщения | ${siteName} доска объявлений`}
        </title>

        <meta
          name="description"
          content="Сообщения пользователя"
        />
      </Helmet>

      <div
        className="
          flex
          w-full
          min-w-0
          min-h-0
          h-[calc(100dvh-80px)]
          overflow-hidden
          bg-white
        "
      >
        {/* =========================================
            СПИСОК ДИАЛОГОВ
        ========================================= */}

        <div
          className={`
            w-full
            lg:w-1/2
            min-w-0
            min-h-0
            h-full
            overflow-hidden
            border-r
            border-gray-200
            bg-white

            ${selectedChat
              ? "hidden lg:block"
              : "block"
            }
          `}
        >
          <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
            <ConversationsList
              selectedChat={selectedChat}
              setSelectedChat={setSelectedChat}
              selectedConversation={selectedConversation}
              setSelectedConversation={setSelectedConversation}
            />
          </div>
        </div>

        {/* =========================================
            CHAT
        ========================================= */}

        <div
          className={`
            w-full
            lg:w-1/2
            min-w-0
            min-h-0
            h-full
            bg-gray-50
            overflow-hidden

            ${selectedChat
              ? "flex"
              : "hidden lg:flex"
            }
          `}
        >
          {selectedChat ? (
            <ChatRoom
              chatId={selectedChat}
              conversation={selectedConversation}
              onBack={handleBackToList}
            />
          ) : (
            <div
              className="
                flex
                flex-1
                min-h-0
                items-center
                justify-center
                px-4
                text-center
                text-gray-500
              "
            >
              Выберите диалог
            </div>
          )}
        </div>
      </div>
    </ChatLayout>
  );
}