import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";

export default function ProfileHeader({
  user,
  isStaff,
  isModerator,
  listingsCount,
  promotionCost,
  onAvatarClick,
  onRatingsClick,
  onOpenSettings,
  onContactAdmin,
  onLogout,
}) {
  return (
    <section className="relative mb-7 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">
      {/* Декоративная панель */}
      <div className="relative overflow-hidden bg-linear-to-br from-[#071632] via-[#102c5c] to-[#1749a0] px-5 py-7 text-white sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          {/* Пользователь */}
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={onAvatarClick}
              aria-label="Изменить фотографию профиля"
              className="group relative h-19 w-19 shrink-0 overflow-hidden rounded-2xl border-2 border-white/30 bg-white/10 shadow-xl transition hover:scale-[1.03] sm:h-24 sm:w-24"
            >
              <img
                src={
                  user?.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user?.name || "ZEO"
                  )}&background=E0ECFF&color=1749A0&size=160`
                }
                alt="Аватар пользователя"
                className="h-full w-full object-cover"
              />

              <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-xs font-semibold opacity-0 transition group-hover:opacity-100">
                Изменить
              </span>
            </button>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Мой аккаунт
                </span>

                {user?.isBlocked && (
                  <span className="rounded-full bg-red-400/15 px-2.5 py-1 text-[10px] font-bold text-red-200">
                    Аккаунт заблокирован
                  </span>
                )}
              </div>

              <h1 className="truncate text-2xl font-black tracking-tight sm:text-3xl">
                {user?.name || "Мой профиль"}
              </h1>

              <button
                type="button"
                onClick={onRatingsClick}
                className="mt-2 inline-flex items-center gap-2 rounded-lg text-sm text-blue-100 transition hover:text-white"
              >
                <span className="text-lg text-amber-300">★</span>

                <span className="font-bold text-white">
                  {Number(user?.rating?.average || 0).toFixed(1)}
                </span>

                <span className="text-blue-200">
                  · {user?.rating?.count || 0} отзывов
                </span>

                <span aria-hidden="true">→</span>
              </button>

              <p className="mt-1.5 text-xs text-blue-200/80">
                На ZEO с{" "}
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("ru-RU")
                  : "недавнего времени"}
              </p>
            </div>
          </div>

          {/* Баллы */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm sm:min-w-47.5 sm:justify-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-2xl">
              ⭐
            </div>

            <div>
              <p className="text-xs font-medium text-blue-200">
                Ваши баллы
              </p>

              <p className="mt-0.5 text-3xl font-black leading-none">
                {user?.points || 0}
              </p>

              <p className="mt-1 text-[11px] text-blue-200/80">
                Продвижение — {promotionCost} баллов
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Быстрые действия */}
      <div className="flex flex-wrap items-center gap-3 p-4 sm:px-6 sm:py-5">
        {!user?.isBlocked && (
          <Link
            to="/create-listing"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
          >
            <span className="text-lg leading-none">+</span>
            Подать объявление
          </Link>
        )}

        {isStaff && (
          <Link
            to="/admin"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-br from-[#101d3b] via-blue-700 to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
          >
            <span>🛡️</span>
            {isModerator
              ? "Панель модератора"
              : "Панель администратора"}
          </Link>
        )}

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <span>⚙️</span>
          Настройки профиля
        </button>

        <button
          type="button"
          onClick={onContactAdmin}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <span>💬</span>
          Поддержка
        </button>

        {/* Правая часть */}
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-500">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
              <span className="text-lg">📦</span>
            </span>

            <span>
              Мои объявления
              <strong className="ml-1.5 text-slate-900">
                {listingsCount}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:bg-rose-50 active:scale-[0.98]"
          >
            <LogOut size={17} />
            <span>Выйти</span>
          </button>
        </div>
      </div>
    </section>
  );
}