
import {
  MessageCircle,
  X,
  Send,
  Check,
  Headphones,
  RefreshCw,
  Trash2,
} from "lucide-react";

import {
  SUPPORT_QUICK_REPLIES,
} from "../utils/supportConstants";

import {
  getId,
  getMessageSenderId,
  getCustomerName,
  getLastMessage,
  formatTime,
} from "../utils/supportHelpers";

export default function SupportOperatorPanel({
  open,
  setOpen,
  conversations,
  selectedConversation,
  messages,
  user,
  loading,
  sending,
  closing,
  text,
  setText,
  deletingConversationId,
  onRefresh,
  onSelectConversation,
  onDeleteConversation,
  onClaimConversation,
  onQuickReply,
  onSend,
}) {
  
if (!open) {
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Открыть операторскую поддержку"
      className="
        fixed
        right-4
        bottom-[calc(88px+env(safe-area-inset-bottom))]
        z-9999
        flex h-13 w-13
        items-center justify-center
        rounded-2xl
        border border-white/20
        bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500
        text-white
        shadow-[0_6px_24px_rgba(16,29,59,0.3)]
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-xl
        active:scale-95
      "
    >
      <Headphones size={23} />

      {conversations.some(
        (item) => Number(item.unreadCount || 0) > 0
      ) && (
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-red-500" />
      )}
    </button>
  );
}


  const selected = selectedConversation;

  const currentUserId = getId(user);
  const claimedById = getId(selected?.supportClaimedBy);

  const isClaimedByMe =
    Boolean(claimedById) &&
    claimedById === currentUserId;

  const isClaimedByOther =
    Boolean(claimedById) &&
    claimedById !== currentUserId;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSend(event);
  };

  return (
    <section className="fixed inset-x-2 bottom-2 top-2 z-9999 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-auto sm:h-[min(760px,calc(100dvh-32px))] sm:w-[min(900px,calc(100vw-32px))]">

      {/* Шапка */}
      <header className="flex items-center justify-between gap-3 bg-linear-to-r from-[#101d3b] to-[#1764d8] px-4 py-4 text-white sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
            <Headphones size={24} />
          </div>

          <div>
            <h2 className="font-bold">
              Центр поддержки
            </h2>

            <p className="text-xs text-blue-100">
              Режим оператора · ZEO
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Обновить обращения"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Закрыть операторскую панель"
            className="flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-white/15"
          >
            <X size={21} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">

        {/* Список обращений */}
        <aside className="flex max-h-[38%] min-h-0 flex-col border-b border-slate-200 bg-slate-50 md:max-h-none md:w-75 md:shrink-0 md:border-b-0 md:border-r">
          <div className="border-b border-slate-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                Обращения
              </h3>

              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                {conversations.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Выберите клиента для переписки
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <MessageCircle
                  size={30}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Обращений пока нет
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Новые сообщения клиентов появятся здесь.
                </p>
              </div>
            ) : (
              conversations.map((item) => {
                const active =
                  getId(selected) === getId(item);

                const unread = Number(item.unreadCount || 0);
                const itemClaimedById =
                  getId(item.supportClaimedBy);

                const itemClaimedByMe =
                  Boolean(itemClaimedById) &&
                  itemClaimedById === currentUserId;

                const itemClaimedByOther =
                  Boolean(itemClaimedById) &&
                  itemClaimedById !== currentUserId;

                return (
                  <div
                    key={item._id}
                    className={`flex items-stretch gap-1 border-b border-slate-100 px-2 ${
                      active ? "bg-blue-50" : "bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectConversation(item)}
                      className="flex min-w-0 flex-1 items-start gap-3 px-2 py-3.5 text-left transition hover:bg-slate-50"
                    >
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#101d3b] to-[#1764d8] text-sm font-bold text-white">
                        {getCustomerName(item)
                          .trim()
                          .charAt(0)
                          .toUpperCase() || "К"}

                        {unread > 0 && (
                          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                            {unread > 99 ? "99+" : unread}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-slate-900">
                            {getCustomerName(item)}
                          </span>

                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              item.status === "closed"
                                ? "bg-slate-100 text-slate-500"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {item.status === "closed"
                              ? "Закрыто"
                              : "Активно"}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {getLastMessage(item)}
                        </p>

                        {item.status !== "closed" && (
                          <p
                            className={`mt-1 text-[11px] font-semibold ${
                              itemClaimedByMe
                                ? "text-emerald-700"
                                : itemClaimedByOther
                                  ? "text-amber-700"
                                  : "text-blue-600"
                            }`}
                          >
                            {itemClaimedByMe
                              ? "Вы отвечаете"
                              : itemClaimedByOther
                                ? `Оператор: ${
                                    item.supportClaimedBy?.name ||
                                    "уже назначен"
                                  }`
                                : "Ожидает оператора"}
                          </p>
                        )}
                      </div>
                    </button>

                    {user?.role === "admin" && (
                      <button
                        type="button"
                        onClick={() =>
                          onDeleteConversation(item)
                        }
                        disabled={
                          Boolean(deletingConversationId) ||
                          item.status !== "closed"
                        }
                        aria-label={`Удалить обращение: ${getCustomerName(item)}`}
                        title={
                          item.status === "closed"
                            ? "Удалить обращение"
                            : "Сначала завершите диалог"
                        }
                        className="my-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingConversationId === getId(item) ? (
                          <RefreshCw
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Переписка */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-slate-50">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <MessageCircle
                size={38}
                className="text-blue-500"
              />

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                Рабочее место оператора
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                Выберите обращение слева, чтобы прочитать сообщения
                и ответить клиенту.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-slate-900">
                    {getCustomerName(selected)}
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-500">
                    Обращение #{String(selected._id).slice(-6)}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    selected.status === "closed"
                      ? "bg-slate-100 text-slate-500"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {selected.status === "closed"
                    ? "Завершено"
                    : "В работе"}
                </span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-5">
                {loading ? (
                  <div className="flex h-full items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400">
                    В этом обращении пока нет сообщений.
                  </div>
                ) : (
                  messages.map((message) => {
                    const own =
                      getMessageSenderId(message) === currentUserId;

                    return (
                      <div
                        key={message._id || message.id}
                        className={`flex ${
                          own ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-5 sm:max-w-[78%] ${
                            own
                              ? "rounded-br-md bg-[#1764d8] text-white"
                              : "rounded-bl-md border border-slate-100 bg-white text-slate-800 shadow-sm"
                          }`}
                        >
                          <p className="whitespace-pre-wrap wrap-break-word">
                            {message.text}
                          </p>

                          <p
                            className={`mt-1.5 text-right text-[10px] ${
                              own
                                ? "text-blue-100"
                                : "text-slate-400"
                            }`}
                          >
                            {formatTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Панель ответа */}
              <div className="border-t border-slate-200 bg-white p-3 sm:p-4">
                {selected.status === "closed" ? (
                  <div className="rounded-xl bg-slate-100 px-4 py-3 text-center text-sm text-slate-500">
                    Обращение завершено. Отправка сообщений недоступна.
                  </div>
                ) : isClaimedByOther ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <Headphones size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="font-bold text-amber-900">
                          Обращение уже в работе
                        </p>

                        <p className="mt-1 text-sm leading-5 text-amber-800">
                          Отвечает оператор{" "}
                          <strong>
                            {selected.supportClaimedBy?.name ||
                              "поддержки ZEO"}
                          </strong>
                          . Вы можете просматривать переписку, но
                          отправлять сообщения нельзя.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : !isClaimedByMe ? (
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                    <p className="font-bold text-slate-900">
                      Обращение ожидает оператора
                    </p>

                    <p className="mt-1 text-sm leading-5 text-slate-600">
                      Закрепите обращение за собой, чтобы начать
                      отвечать клиенту.
                    </p>

                    <button
                      type="button"
                      onClick={() => onClaimConversation(selected)}
                      disabled={loading || sending || closing}
                      className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1764d8] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <MessageCircle size={18} />
                      {loading
                        ? "Берём обращение..."
                        : "Ответить и взять в работу"}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2">
                      <p className="text-xs font-semibold text-emerald-800">
                        <Check
                          size={14}
                          className="mr-1 inline"
                        />
                        Обращение закреплено за вами
                      </p>

                      <span className="text-[10px] text-emerald-700">
                        Можно отвечать
                      </span>
                    </div>

                    {/* Быстрые ответы */}
                    <div className="mb-3 rounded-2xl border border-blue-100 bg-slate-50 p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-700">
                          Быстрые ответы
                        </p>

                        <span className="text-[10px] text-slate-400">
                          Отправка в один клик
                        </span>
                      </div>

                      <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto">
                        {SUPPORT_QUICK_REPLIES.map((reply) => (
                          <button
                            key={reply.label}
                            type="button"
                            disabled={sending || loading || closing}
                            onClick={() => onQuickReply(reply)}
                            className="rounded-xl border border-blue-100 bg-white px-3 py-2 text-left text-xs font-semibold text-[#1764d8] transition hover:border-blue-300 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {reply.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Поле сообщения */}
                    <form
                      onSubmit={handleSubmit}
                      className="flex items-end gap-2"
                    >
                      <textarea
                        name="operatorReply"
                        value={text}
                        onChange={(event) =>
                          setText(event.target.value)
                        }
                        onKeyDown={(event) => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    !event.nativeEvent.isComposing
  ) {
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }
}}
                        rows={2}
                        maxLength={5000}
                        placeholder="Ответить клиенту..."
                        disabled={sending || loading || closing}
                        className="max-h-32 min-h-11 min-w-0 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
                      />

                      <button
                        type="submit"
                        disabled={
                          !text.trim() ||
                          sending ||
                          loading ||
                          closing
                        }
                        aria-label="Отправить ответ клиенту"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 text-white transition hover:bg-[#1764d8] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <Send size={18} />
                      </button>
                    </form>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
