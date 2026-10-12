import { useEffect, useState } from "react";
import { MessageCircle, MessagesSquare } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import ConversationsList from "../Chat/ConversationsList";
import ChatRoom from "../Chat/ChatRoom";
import ChatLayout from "../../layouts/ChatLayout";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

export default function MessagesPage() {
  const location = useLocation();

  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);

  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const siteName = settings?.siteName?.trim() || "BB";

  // Открытие диалога из профиля, объявления или другого раздела
  useEffect(() => {
    const conversationId = location.state?.conversationId;

    if (conversationId) {
      setSelectedChat(conversationId);
      setSelectedConversation(null);
    }
  }, [location.state]);

  // Выбор диалога
  const handleSelectChat = (conversation) => {
    if (!conversation?._id) return;

    setSelectedChat(conversation._id);
    setSelectedConversation(conversation);
  };

  // Возврат к списку на мобильных устройствах
  const handleBackToList = () => {
    setSelectedChat(null);
    setSelectedConversation(null);
  };

  return (
    <ChatLayout>
      <Helmet>
        <title>{`Сообщения | ${siteName} — доска объявлений`}</title>
        <meta
          name="description"
          content="Ваши сообщения и переписки на доске объявлений."
        />
      </Helmet>

      <section className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden px-0 sm:px-4 lg:px-6">
        {/* Заголовок страницы */}
        <div className="hidden shrink-0 items-center gap-3 py-5 lg:flex">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <MessagesSquare size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Сообщения
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Общайтесь с покупателями и продавцами
            </p>
          </div>
        </div>

        {/* Основная панель */}
        <div className="relative flex min-h-0 w-full flex-1 overflow-hidden bg-white sm:rounded-2xl sm:border sm:border-gray-200 sm:shadow-sm">
          {/* Список диалогов */}
          <aside
            className={`
              h-full min-h-0 min-w-0 w-full overflow-hidden bg-white
              lg:w-[360px] lg:flex-none xl:w-[400px]
              ${
                selectedChat
                  ? "hidden lg:block"
                  : "block"
              }
            `}
          >
            <div className="flex h-full min-h-0 flex-col">
              {/* Заголовок списка */}
              <div className="flex shrink-0 items-center gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                  <MessageCircle size={21} />
                </div>

                <div className="min-w-0">
                  <h2 className="font-semibold text-gray-900">
                    Ваши диалоги
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Покупатели, продавцы и поддержка
                  </p>
                </div>
              </div>

              {/* Список */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <ConversationsList
                  selectedChat={selectedChat}
                  setSelectedChat={setSelectedChat}
                  selectedConversation={selectedConversation}
                  setSelectedConversation={setSelectedConversation}
                />
              </div>
            </div>
          </aside>

          {/* Разделитель */}
          <div className="hidden w-px shrink-0 bg-gray-200 lg:block" />

          {/* Область переписки */}
          <main
            className={`
              h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-gray-50
              ${
                selectedChat
                  ? "flex"
                  : "hidden lg:flex"
              }
            `}
          >
            {selectedChat ? (
              <div className="flex h-full min-h-0 w-full min-w-0 flex-1 overflow-hidden">
                <ChatRoom
                  key={selectedChat}
                  chatId={selectedChat}
                  conversation={selectedConversation}
                  onBack={handleBackToList}
                />
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-10 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-gray-200 bg-white text-gray-300 shadow-sm">
                  <MessagesSquare size={36} strokeWidth={1.5} />
                </div>

                <h2 className="mt-5 text-lg font-semibold text-gray-800">
                  Выберите диалог
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Здесь появится переписка с покупателем,
                  продавцом или службой поддержки.
                </p>
              </div>
            )}
          </main>
        </div>
      </section>
    </ChatLayout>
  );
}
