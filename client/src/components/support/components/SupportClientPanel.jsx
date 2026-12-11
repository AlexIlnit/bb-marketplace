
import {
  MessageCircle,
  X,
  Check,
  Headphones
} from "lucide-react";

import SupportMessageList from "./SupportMessageList";
import SupportRating from "./SupportRating";
import SupportMessageInput from "./SupportMessageInput";

export default function SupportClientPanel({
  open,
  setOpen,
  unreadSupportCount,
  onCloseWidget,

  conversation,
  messages,
  text,
  setText,
  loading,
  sending,
  closing,
  isClosed,

  visitorName,
  nameInput,
  setNameInput,
  emailInput,
  setEmailInput,
  nameError,
  visitorEmail,
  setNameError,
  onSkipRating,

  ratingSent,
  selectedRating,
  setSelectedRating,
  ratingComment,
  setRatingComment,
  ratingSending,
  ratingSkipped,


  showCloseConfirm,
  setShowCloseConfirm,
  selectedClosingTag,
  setSelectedClosingTag,

  ratingOptions,
  quickStartTopics,
  closingTags,
  currentUserId,

  onSaveName,
  onQuickStart,
  onSend,
  onCloseConversation,
  onRating,
  onNewConversation,
}) {
  return (
    <>
      

{!open && (
  <button
    type="button"
    onClick={() => setOpen(true)}
    aria-label="Открыть поддержку"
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
    <MessageCircle size={23} />

    <span className="absolute right-0 top-0 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-cyan-400" />

    {unreadSupportCount > 0 && (
      <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
        {unreadSupportCount > 99 ? "99+" : unreadSupportCount}
      </span>
    )}
  </button>
)}



      {open && (
        <div className="fixed bottom-3 right-3 z-9999 flex h-[min(680px,calc(100dvh-24px))] w-[calc(100vw-24px)] max-w-97.5 flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
          {/* Шапка */}
          <header className="flex items-center justify-between gap-3 bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20">
                <Headphones size={23} />
              </div>

              <div>
                <div className="text-base font-bold">
                  Поддержка
                </div>

                <div className="flex items-center gap-1 text-xs text-green-50">
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                  Мы на связи
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {conversation?.status === "active" &&
                messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCloseConfirm(true)}
                    className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold transition hover:bg-white/20"
                  >
                    Завершить
                  </button>
                )}

              <button
                type="button"
                onClick={onCloseWidget}
                aria-label="Закрыть поддержку"
                className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/15"
              >
                <X size={21} />
              </button>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
            {loading ? (
              <div className="flex flex-1 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              </div>
            ) : isClosed ? (
              /* Завершённое обращение и оценка */
              <div className="flex min-h-0 flex-1 flex-col items-center justify-start overflow-y-auto px-4 py-4 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                  <Check size={34} className="text-blue-600" />
                </div>

                <SupportRating
  ratingSent={ratingSent}
  ratingSkipped={ratingSkipped}
  selectedRating={selectedRating}
  setSelectedRating={setSelectedRating}
  ratingComment={ratingComment}
  setRatingComment={setRatingComment}
  ratingSending={ratingSending}
  ratingOptions={ratingOptions}
  closingTags={closingTags}
  selectedClosingTag={selectedClosingTag}
  setSelectedClosingTag={setSelectedClosingTag}
  onRating={onRating}
  onSkipRating={onSkipRating}
/>

                <button
                  type="button"
                  onClick={onNewConversation}
                  disabled={loading}
                  className="mb-2 mt-4 h-12 w-full max-w-80 shrink-0 rounded-xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 font-semibold text-white transition hover:bg-[#1764d8] disabled:opacity-50"
                >
                  {loading ? "Открываем..." : "Начать новый разговор"}
                </button>
              </div>
            ) : (
              <>
                {/* История сообщений и приветствие */}
                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5">
                  {messages.length === 0 && !conversation?._id && (
                    <div className="py-5">
                      {!visitorName ? (
                        <>
                          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-[#101d3b] to-[#1764d8] text-white">
                            <Headphones size={30} />
                          </div>

                          <div className="mt-5 text-center">
                            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                              ZEO · Поддержка
                            </p>

                            <h3 className="mt-2 text-2xl font-extrabold text-[#101d3b]">
                              Добро пожаловать! 👋
                            </h3>

                            <p className="mx-auto mt-2 max-w-67.5 text-sm leading-6 text-slate-500">
                              Мы готовы помочь вам разобраться с любым вопросом.
                            </p>
                          </div>

                          <form
                            onSubmit={onSaveName}
                            className="mt-6 space-y-3"
                          >
                            <label
                              htmlFor="support-visitor-name"
                              className="block text-sm font-semibold text-slate-800"
                            >
                              Как к вам обращаться?
                            </label>

                            <input
                              id="support-visitor-name"
                              name="supportVisitorName"
                              type="text"
                              autoComplete="given-name"
                              maxLength={50}
                              required
                              value={nameInput}
                              onChange={(event) => {
                                setNameInput(event.target.value);
                                setNameError("");
                              }}
                              placeholder="Введите ваше имя"
                              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <label
                              htmlFor="support-visitor-email"
                              className="block text-sm font-semibold text-slate-800"
                            >
                              Ваш email
                            </label>

                            <input
                              id="support-visitor-email"
                              name="supportVisitorEmail"
                              type="email"
                              autoComplete="email"
                              maxLength={254}
                              required
                              value={emailInput}
                              onChange={(event) => {
                                setEmailInput(event.target.value);
                                setNameError("");
                              }}
                              placeholder="example@mail.com"
                              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            {nameError && (
                              <p className="text-xs text-red-600">
                                {nameError}
                              </p>
                            )}

                            <button
                              type="submit"
                              disabled={
                                loading ||
                                nameInput.trim().length < 2 ||
                                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                                  emailInput.trim()
                                )
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#1764d8] disabled:opacity-40"
                            >
                              {loading
                                ? "Открываем обращение..."
                                : "Начать общение"}
                              <MessageCircle size={17} />
                            </button>
                          </form>
                        </>
                      ) : (
                        <>
                          <h3 className="text-center text-xl font-extrabold text-slate-900">
                            Рады знакомству, {visitorName}! 👋
                          </h3>

                          <p className="mx-auto mt-2 max-w-67.5 text-center text-sm leading-6 text-slate-500">
                            Выберите тему обращения или напишите нам сообщение.
                          </p>

                          <div className="mt-5">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                              Популярные вопросы
                            </p>

                            <div className="flex flex-wrap gap-2">
                              {quickStartTopics.map((topic) => (
                                <button
                                  key={topic.label}
                                  type="button"
                                  disabled={sending || loading}
                                  onClick={() => onQuickStart(topic.text)}
                                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-[#101d3b] shadow-sm transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
                                >
                                  {topic.label}
                                </button>
                              ))}
                            </div>

                            <p className="mt-3 text-xs text-slate-400">
                              Или напишите свой вопрос ниже.
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <SupportMessageList
                    messages={messages}
                    currentUserId={currentUserId}
                    compact
                  />
                </div>

                {/* Поле отправки сообщения */}
                <SupportMessageInput
  text={text}
  setText={setText}
  sending={sending}
  loading={loading}
  isClosed={isClosed}
  onSend={onSend}
/>
              </>
            )}
          </div>

          {/* Подтверждение завершения разговора */}
          {showCloseConfirm && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 p-5 backdrop-blur-sm">
              <div className="w-full rounded-3xl bg-white p-6 shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                  <Check size={27} className="text-blue-600" />
                </div>

                <h3 className="mt-4 text-center text-xl font-bold text-slate-900">
                  Завершить разговор?
                </h3>

                <p className="mt-2 text-center text-sm leading-5 text-slate-500">
                  После завершения вы сможете оценить качество обслуживания.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCloseConfirm(false)}
                    className="h-11 rounded-xl bg-slate-100 font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    Отмена
                  </button>

                  <button
                    type="button"
                    onClick={onCloseConversation}
                    disabled={closing || messages.length === 0}
                    className="h-11 rounded-xl bg-[#1764d8] font-semibold text-white transition hover:bg-blue-700 disabled:bg-slate-300"
                  >
                    {closing ? "Завершаем..." : "Завершить"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
