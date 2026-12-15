import { useEffect, useState } from "react";
import {
  MessageCircle,
  MessagesSquare,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import ConversationsList from "../Chat/ConversationsList";
// import ChatRoom from "../Chat/ChatRoom";
import ChatRoom from "../../components/chat/ChatRoom";
import ChatLayout from "../../layouts/ChatLayout";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { getConversations } from "../../api/chatApi";

export default function MessagesPage() {
  const location = useLocation();

  const [selectedChat, setSelectedChat] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);

  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const siteName = settings?.siteName?.trim() || "ZEO";

 useEffect(() => {
  let cancelled = false;

  const conversationId = location.state?.conversationId;

  if (!conversationId) return;

  const loadSelectedConversation = async () => {
    setSelectedChat(conversationId);

    try {
      const { data } = await getConversations();

      if (cancelled) return;

      const list = Array.isArray(data) ? data : [];
      const conversation = list.find(
        (item) => String(item._id) === String(conversationId)
      );

      setSelectedConversation(conversation || null);
    } catch (error) {
      console.error("Не удалось загрузить выбранный диалог:", error);
    }
  };

  loadSelectedConversation();

  return () => {
    cancelled = true;
  };
}, [location.state?.conversationId]);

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
        <title>{`Сообщения | ${siteName} — доска объявлений`}</title>
        <meta
          name="description"
          content="Ваши сообщения и переписки на доске объявлений ZEO."
        />
      </Helmet>

      <section className="relative isolate flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-[#f4f7fc]">
        {/* Декоративный фон */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-32 -top-36 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
        </div>

        <div className="mx-auto flex min-h-0 w-full max-w-400 flex-1 flex-col px-0 sm:px-4 sm:py-4 lg:px-8 lg:py-6">
          {/* Заголовок страницы */}
          {/* <header
            className={`relative mb-4 hidden shrink-0 items-center justify-between gap-4 overflow-hidden rounded-3xl bg-linear-to-r from-[#101d3b] via-blue-950 to-blue-800 px-6 py-5 text-white shadow-lg shadow-blue-950/10 sm:flex lg:px-8 lg:py-6 ${
              selectedChat ? "" : ""
            }`}
          >
            <div className="pointer-events-none absolute inset-0 opacity-20">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.13) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                  maskImage:
                    "linear-gradient(to right, black, transparent 85%)",
                }}
              />
              <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full bg-cyan-400/30 blur-3xl" />
            </div>

            <div className="relative flex min-w-0 items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner backdrop-blur-sm">
                <MessagesSquare size={27} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <Sparkles size={14} className="text-cyan-300" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-200">
                    Zeo · Общение
                  </span>
                </div>

                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Сообщения
                </h1>

                <p className="mt-1 text-sm text-blue-100/80">
                  Все ваши диалоги — в одном месте
                </p>
              </div>
            </div>

            <div className="relative hidden items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm text-blue-50 backdrop-blur-sm md:flex">
              <ShieldCheck size={18} className="text-cyan-300" />
              <span>Общайтесь напрямую</span>
            </div>
          </header> */}

          {/* Мобильная шапка */}
          {/* <div className="flex shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white px-4 py-3 sm:hidden">
            {selectedChat ? (
              <button
                type="button"
                onClick={handleBackToList}
                aria-label="Вернуться к диалогам"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-95"
              >
                <ArrowRight
                  size={20}
                  className="rotate-180"
                />
              </button>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <MessagesSquare size={21} />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-bold text-slate-900">
                {selectedChat ? "Переписка" : "Сообщения"}
              </h1>
              <p className="truncate text-xs text-slate-500">
                {selectedChat
                  ? "Ваш диалог"
                  : "Покупатели, продавцы и поддержка"}
              </p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
              <MessageCircle size={18} />
            </div>
          </div> */}

          {/* Основная область чатов */}
          <div className="relative flex min-h-0 w-full flex-1 overflow-hidden bg-white sm:rounded-3xl sm:border sm:border-slate-200/80 sm:shadow-[0_12px_45px_rgba(15,23,42,0.06)]">
            {/* Левая панель */}
            <aside
              className={`h-full min-h-0 min-w-0 w-full shrink-0 overflow-hidden bg-white lg:w-85 xl:w-97.5 ${
                selectedChat ? "hidden lg:block" : "block"
              }`}
            >
              <div className="flex h-full min-h-0 flex-col overflow-hidden">
                {/* Заголовок списка */}
                <div className="relative flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5   bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
">
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-blue-600 via-indigo-500 to-cyan-400" />

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-50 to-indigo-50 text-blue-700 ring-1 ring-blue-100/80">
                    <MessageCircle size={22} strokeWidth={1.9} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-bold text-white sm:text-base">
                      Ваши диалоги
                    </h2>
                    <p className="mt-1 text-xs text-white">
                      История ваших сообщений
                    </p>
                  </div>

                  <div className="hidden h-8 w-8 items-center justify-center rounded-xl bg-slate-50 text-slate-400 sm:flex">
                    <MessagesSquare size={16} />
                  </div>
                </div>

                {/* Прокрутка списка */}
                <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-color:#cbd5e1_transparent] [scrollbar-thin]">
                  <ConversationsList
  selectedChat={selectedChat}
  setSelectedChat={setSelectedChat}
  selectedConversation={selectedConversation}
  setSelectedConversation={setSelectedConversation}
  onSelectChat={handleSelectChat}
/>
                </div>

                {/* Нижняя подсказка */}
                <div className="hidden shrink-0 border-t border-slate-100 bg-slate-50/70 px-5 py-3 sm:block">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck
                      size={15}
                      className="shrink-0 text-emerald-600"
                    />
                    <span>Общайтесь безопасно и напрямую</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* Разделитель */}
            <div className="hidden w-px shrink-0 bg-linear-to-b from-transparent via-slate-200 to-transparent lg:block" />

            {/* Правая панель */}
            <main
              className={`h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-[#f8faff] ${
                selectedChat ? "flex" : "hidden lg:flex"
              }`}
            >
              {selectedChat ? (
                <div className="flex h-full min-h-0 max-h-full w-full min-w-0 flex-1 overflow-hidden">
                  <ChatRoom
                    key={selectedChat}
                    chatId={selectedChat}
                    conversation={selectedConversation}
                    onBack={handleBackToList}
                  />
                </div>
              ) : (
                <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-6 py-10 text-center">
                  {/* Декоративное свечение */}
                  <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/50 blur-3xl" />

                  <div className="relative mx-auto flex max-w-md flex-col items-center">
                    <div className="relative mb-7">
                      <div className="absolute -inset-3 rounded-4xl bg-linear-to-br from-blue-200/60 to-indigo-200/50 blur-xl" />

                      <div className="relative flex h-24 w-24 items-center justify-center rounded-4xl border border-white bg-linear-to-br from-white to-blue-50 text-blue-700 shadow-[0_12px_35px_rgba(37,99,235,0.12)] ring-1 ring-blue-100/70">
                        <MessagesSquare
                          size={41}
                          strokeWidth={1.5}
                        />

                        <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#f8faff] bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-md">
                          <MessageCircle size={16} />
                        </span>
                      </div>
                    </div>

                    <span className="mb-3 rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700 shadow-sm">
                      ZEO · Сообщения
                    </span>

                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      Ваше общение начинается здесь
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
                      Выберите диалог слева, чтобы продолжить
                      общение с покупателем, продавцом или
                      службой поддержки.
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm">
                        <MessageCircle
                          size={15}
                          className="text-blue-600"
                        />
                        Личные сообщения
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm">
                        <ShieldCheck
                          size={15}
                          className="text-emerald-600"
                        />
                        Поддержка ZEO
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </section>
    </ChatLayout>
  );
}