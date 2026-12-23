
import {
  X,
  Heart,
  User,
  LogOut,
  PlusCircle,
  MessageCircle,
  Shield,
  House,
  ChevronRight,
  Store,
  Bell,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useEffect, useState } from "react";

export default function MobileMenu({ open,
  onClose,
  user,
  notifications = [],
  unreadCount = 0,
  fetchNotifications,
  markAsRead
 }) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const handleOpenNotifications = async () => {
  setNotificationsOpen(true);

  try {
    await fetchNotifications?.();
  } catch (error) {
    console.error("Ошибка загрузки уведомлений:", error);
  }
};

  // Закрытие по Escape
  useEffect(() => {
    if (!open) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  // Выход из аккаунта
  const handleLogout = async () => {
    try {
      await logout?.();
    } finally {
      onClose();
      navigate("/", { replace: true });
    }
  };

  const menuItems = [
    {
      to: "/",
      label: "Главная",
      icon: House,
    },
    {
      to: "/favorites",
      label: "Избранное",
      icon: Heart,
    },
    {
      to: "/messages",
      label: "Сообщения",
      icon: MessageCircle,
    },
  ];

  const linkClass =
    "group flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-700 active:scale-[0.98]";

  const iconClass =
    "shrink-0 text-slate-400 transition-colors duration-200 group-hover:text-blue-600";

  return (
    <div
      className="fixed inset-0 z-9998 bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Мобильное меню"
        className="flex h-full w-[min(340px,88vw)] flex-col overflow-hidden border-r border-white/20 bg-white shadow-2xl shadow-slate-950/20 animate-in slide-in-from-left duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Верхняя часть */}
        <div className="relative shrink-0 overflow-hidden bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800 px-5 pb-5 pt-5 text-white">
          <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-20 h-32 w-32 rounded-full bg-cyan-400/15 blur-2xl" />

          <div className="relative flex items-center justify-between">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3"
              aria-label="ZEO — главная"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-sm">
                <Store size={24} strokeWidth={2.2} />
              </span>

              <span>
                <span className="block text-xl font-extrabold tracking-tight">
                  ZEO
                </span>
                <span className="block text-[11px] font-medium text-blue-100">
                  Покупай. Продавай. Находи.
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть меню"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
            >
              <X size={21} />
            </button>
          </div>

          {user ? (
            <Link
              to="/profile"
              onClick={onClose}
              className="relative mt-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 transition hover:bg-white/15"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/20 bg-white/15">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={22} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {user.name || "Мой профиль"}
                </p>
                <p className="mt-0.5 text-xs text-blue-100">
                  {user.role === "admin" ? "Администратор" : "Личный кабинет"}
                </p>
              </div>

              <ChevronRight size={18} className="shrink-0 text-blue-100" />
            </Link>
          ) : (
            <div className="relative mt-5">
              <p className="text-lg font-bold">Добро пожаловать!</p>
              <p className="mt-1 text-sm leading-5 text-blue-100">
                Находите нужное и продавайте легко.
              </p>
            </div>
          )}
        </div>

        {/* Навигация */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Навигация
          </p>

          <nav className="flex flex-col gap-1">
            {menuItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className={linkClass}
              >
                <Icon size={19} className={iconClass} />
                <span className="flex-1">{label}</span>
                <ChevronRight
                  size={16}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500"
                />
              </Link>
            ))}
          </nav>

          {user && (
  <button
    type="button"
    onClick={handleOpenNotifications}
    aria-label={`Уведомления. Непрочитанных: ${unreadCount}`}
    className={`${linkClass} w-full text-left`}
  >
    <span className="relative shrink-0">
      <Bell
        size={19}
        className="text-slate-400 transition-colors group-hover:text-blue-600"
      />

      {unreadCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full border border-white bg-red-500 px-1 text-[9px] font-bold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </span>

    <span className="flex-1">Уведомления</span>

    <ChevronRight
      size={16}
      className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-500"
    />
  </button>
)}

          {user && (
            <>
              <div className="my-5 border-t border-slate-100" />

              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Мои возможности
              </p>

              <Link
                to="/create-listing"
                onClick={onClose}
                className="group relative flex min-h-14.5 items-center gap-3 overflow-hidden rounded-2xl bg-linear-to-r from-blue-700 via-blue-600 to-indigo-600 px-4 text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-700/25 active:translate-y-0"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <PlusCircle size={21} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">
                    Подать объявление
                  </span>
                  <span className="mt-0.5 block text-[11px] text-blue-100">
                    Разместите товар или услугу
                  </span>
                </span>

                <ChevronRight size={18} className="shrink-0 text-white/80" />
              </Link>

              {user.role === "admin" && (
                <Link
                  to="/admin"
                  onClick={onClose}
                  className={`${linkClass} mt-2`}
                >
                  <Shield size={19} className={iconClass} />
                  <span className="flex-1">Админ-панель</span>
                  <ChevronRight
                    size={16}
                    className="text-slate-300 transition group-hover:text-blue-500"
                  />
                </Link>
              )}
            </>
          )}

          {!user && (
            <div className="mt-5 rounded-2xl border border-blue-100 bg-linear-to-br from-blue-50 to-indigo-50 p-4">
              <p className="text-sm font-bold text-slate-800">
                Присоединяйтесь к ZEO
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Войдите, чтобы сохранять объявления и общаться с продавцами.
              </p>

              <Link
                to="/login"
                onClick={onClose}
                className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 to-blue-600 px-4 text-sm font-bold text-white shadow-md shadow-blue-700/15 transition hover:brightness-110 active:scale-[0.98]"
              >
                <User size={17} />
                Войти в аккаунт
              </Link>
            </div>
          )}
        </div>

        {/* Нижняя часть */}
        {user && (
          <div className="shrink-0 border-t border-slate-100 bg-slate-50/80 p-4">
            <button
              type="button"
              onClick={handleLogout}
              className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600 active:scale-[0.99]"
            >
              <LogOut
                size={19}
                className="text-slate-400 transition group-hover:text-red-500"
              />
              Выйти из аккаунта
            </button>
          </div>
        )}

        {!user && (
          <div className="shrink-0 border-t border-slate-100 px-5 py-3 text-center">
            <p className="text-[11px] text-slate-400">
              ZEO — всё нужное рядом
            </p>
          </div>
        )}

       {notificationsOpen && (
  <div
    className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
    onClick={() => setNotificationsOpen(false)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Уведомления"
      className="flex max-h-[75vh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Заголовок */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-linear-to-r from-[#101d3b] to-[#1764d8] px-4 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <Bell size={20} className="text-yellow-300" />

          <div>
            <h3 className="text-base font-bold">
              Уведомления
            </h3>

            {unreadCount > 0 && (
              <p className="mt-0.5 text-[11px] text-blue-100">
                Непрочитанных: {unreadCount}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setNotificationsOpen(false)}
          aria-label="Закрыть уведомления"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 transition hover:bg-white/20"
        >
          <X size={19} />
        </button>
      </div>

      {/* Список уведомлений */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
              <Bell size={26} />
            </div>

            <p className="text-sm font-semibold text-slate-700">
              Нет уведомлений
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Здесь будут отображаться ваши уведомления
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              type="button"
              key={n._id}
              onClick={async () => {
                try {
                  if (!n.isRead) {
                    await markAsRead?.(n._id);
                  }
                } catch (error) {
                  console.error(
                    "Ошибка прочтения уведомления:",
                    error
                  );
                }

                setNotificationsOpen(false);
                onClose();

                if (n.link) {
                  navigate(n.link);
                }
              }}
              className={`
                block w-full border-b border-slate-100 p-4 text-left
                transition-colors hover:bg-blue-50
                ${n.isRead ? "bg-white" : "bg-blue-50/60"}
              `}
            >
              <p
                className={`
                  text-sm leading-relaxed
                  ${
                    n.isRead
                      ? "font-normal text-slate-600"
                      : "font-semibold text-slate-900"
                  }
                `}
              >
                {n.message}
              </p>

              <span className="mt-1.5 block text-[11px] text-slate-400">
                {new Date(n.createdAt).toLocaleString("ru-RU")}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Нижняя часть */}
      <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setNotificationsOpen(false)}
          className="w-full rounded-xl py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-200"
        >
          Закрыть
        </button>
      </div>
    </div>
  </div>
)} 
      </aside>
    </div>
  );
}
