
import { useState } from "react";
import {
  MoreVertical,
  ArrowLeft,
  Package,
  User,
} from "lucide-react";

import { deleteConversation } from "../../api/chatApi";

export default function ChatHeader({
  chatId,
  conversation,
  otherUser,
  isSupportConversation,
  isSupportOperator,
  onBack,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm("Удалить этот диалог?");

    if (!confirmed || deleting) return;

    try {
      setDeleting(true);

      await deleteConversation(chatId);

      setShowMenu(false);
      onBack?.();
    } catch (error) {
      console.error("Ошибка удаления диалога:", error);
      alert(
        error?.response?.data?.message ||
          "Не удалось удалить диалог"
      );
    } finally {
      setDeleting(false);
    }
  };

  const displayName =
    isSupportConversation
      ? isSupportOperator
        ? otherUser?.name || "Пользователь"
        : otherUser?.name || "Поддержка Zeo"
      : otherUser?.name || "Пользователь";

  return (
    <header
      className="
        h-18 shrink-0 bg-white border-b border-gray-200
        flex items-center px-3 sm:px-5 gap-3 relative z-20
      "
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Назад к диалогам"
          className="
            lg:hidden w-9 h-9 rounded-full flex items-center
            justify-center hover:bg-gray-100 transition
          "
        >
          <ArrowLeft size={20} />
        </button>
      )}

      <div className="w-11 h-11 rounded-full bg-gray-100 overflow-hidden shrink-0">
        {otherUser?.avatar ? (
          <img
            src={otherUser.avatar}
            alt=""
            className="w-full h-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <User size={20} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-gray-900 truncate">
            {displayName}
          </h2>

          {otherUser?.online && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-green-600 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              онлайн
            </span>
          )}
        </div>

        {conversation?.listing?.title && (
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5 min-w-0">
            <Package size={12} className="shrink-0" />
            <span className="truncate">
              {conversation.listing.title}
            </span>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setShowMenu((prev) => !prev)}
          aria-label="Меню диалога"
          className="
            w-9 h-9 rounded-full flex items-center justify-center
            hover:bg-gray-100 text-gray-500 transition
          "
        >
          <MoreVertical size={20} />
        </button>

        {showMenu && (
          <>
            <button
              type="button"
              aria-label="Закрыть меню"
              className="fixed inset-0 z-[-1] cursor-default"
              onClick={() => setShowMenu(false)}
            />

            <div className="
              absolute right-0 top-11 z-30 w-48 bg-white
              border border-gray-200 rounded-xl shadow-xl py-1
              overflow-hidden
            ">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="
                  w-full text-left px-4 py-2.5 text-sm
                  text-red-600 hover:bg-red-50 transition
                  disabled:opacity-50
                "
              >
                {deleting ? "Удаление..." : "Удалить диалог"}
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
