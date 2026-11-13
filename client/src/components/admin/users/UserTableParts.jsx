import {
  ChevronRight,
  Star,
  Users,
  Search,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import { CURRENT_CONSENT_VERSION } from "../../../config/consent.js";

export function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    gray: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-gray-500 leading-tight">
          {title}
        </div>

        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            colors[color] || colors.gray
          }`}
        >
          <Icon size={16} />
        </div>
      </div>

      <div className="text-2xl font-bold text-gray-900 mt-2 tabular-nums">
        {value}
      </div>
    </div>
  );
}

export function RoleBadge({ children, color = "blue" }) {
  const colors = {
    red: "bg-red-50 text-red-700",
    purple: "bg-purple-50 text-purple-700",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <span
      className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap ${
        colors[color] || colors.blue
      }`}
    >
      {children}
    </span>
  );
}

export function InfoBox({ icon: Icon, label, value }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 min-w-0">
      <div className="flex items-center gap-1.5 text-gray-400">
        <Icon size={14} />
        <span className="text-[10px] truncate">{label}</span>
      </div>

      <div className="font-bold text-gray-900 text-lg mt-1">
        {value}
      </div>
    </div>
  );
}


function formatConsentDate(date) {
  if (!date) return "Дата не указана";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Дата не указана";
  }

  return parsedDate.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function UserRow({ user, onClick, getRoleNames }) {
  const roles = getRoleNames(user);

  const hasConsent = user.acceptedTerms === true;

  const isCurrentConsent =
    hasConsent &&
    user.acceptedTermsVersion === CURRENT_CONSENT_VERSION;

  const consentDate = hasConsent
    ? user.acceptedTermsDate
    : user.consentWithdrawnAt;

  return (
    <button
      type="button"
      onClick={onClick}
      className="
        w-full text-left grid grid-cols-1
        md:grid-cols-[minmax(180px,1.5fr)_minmax(130px,1fr)_80px_minmax(140px,1fr)_90px_90px_90px_24px]
        gap-3 items-center px-4 md:px-5 py-3
        hover:bg-gray-50 transition group
      "
    >
      {/* ПОЛЬЗОВАТЕЛЬ */}
      <div className="flex items-center gap-3 min-w-0">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name || "Пользователь"}
            loading="lazy"
            className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold shrink-0">
            {user.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        )}

        <div className="min-w-0">
          <div className="font-semibold text-sm text-gray-900 truncate">
            {user.name || "Без имени"}
          </div>

          <div className="text-xs text-gray-500 truncate">
            {user.email || "Email не указан"}
          </div>

          <div className="md:hidden flex flex-wrap gap-1 mt-1.5">
            {roles.map((role) => (
              <span
                key={role}
                className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-md"
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* РОЛИ */}
      <div className="hidden md:flex flex-wrap gap-1">
        {user.role === "admin" && (
          <RoleBadge color="red">Админ</RoleBadge>
        )}

        {user.role === "moderator" && (
          <RoleBadge color="purple">Модератор</RoleBadge>
        )}

        {user.isSupport && (
          <RoleBadge color="emerald">Оператор</RoleBadge>
        )}

        {user.role !== "admin" &&
          user.role !== "moderator" &&
          !user.isSupport && (
            <RoleBadge color="blue">Пользователь</RoleBadge>
          )}
      </div>

      {/* СТАТУС АККАУНТА */}
      <div className="hidden md:block">
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${
            user.isBlocked
              ? "bg-red-50 text-red-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          {user.isBlocked ? "Блок" : "Активен"}
        </span>
      </div>

      {/* СОГЛАСИЕ */}
<div className="hidden md:flex flex-col items-start gap-1">
  <span
    className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
      !hasConsent
        ? "bg-red-50 text-red-600"
        : isCurrentConsent
          ? "bg-emerald-50 text-emerald-700"
          : "bg-yellow-50 text-yellow-700"
    }`}
  >
    <ShieldCheck size={13} />

    {!hasConsent
      ? "Нет"
      : isCurrentConsent
        ? "Актуально"
        : "Устарело"}
  </span>

  <span className="text-[11px] text-gray-400 flex items-center gap-1 whitespace-nowrap">
    <CalendarDays size={12} />
    {formatConsentDate(consentDate)}
  </span>
</div>

      {/* ОБЪЯВЛЕНИЯ */}
      <div className="hidden md:block text-sm font-semibold text-gray-700">
        {user.listingsCount || 0}
      </div>

      {/* РЕЙТИНГ */}
      <div className="hidden md:block text-sm text-gray-700 whitespace-nowrap">
        <span className="text-yellow-500">★</span>{" "}
        {Number(user.rating?.average || 0).toFixed(1)}
        <span className="text-xs text-gray-400 ml-1">
          ({user.rating?.count || 0})
        </span>
      </div>

      {/* БАЛЛЫ */}
      <div className="hidden md:flex items-center gap-1.5 text-sm font-bold text-indigo-700 whitespace-nowrap">
        <Star size={14} className="text-indigo-500 shrink-0" />
        {Number(user.points || 0).toLocaleString("ru-RU")}
      </div>

      {/* СТРЕЛКА */}
      <div className="flex items-center justify-end">
        <ChevronRight
          size={19}
          className="text-gray-300 group-hover:text-indigo-600 transition"
        />
      </div>

      {/* МОБИЛЬНАЯ ИНФОРМАЦИЯ */}
      <div className="md:hidden flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 -mt-1">
        <span>
          {user.isBlocked ? (
            <span className="text-red-600">Заблокирован</span>
          ) : (
            <span className="text-green-600">Активен</span>
          )}
          {" · "}
          {user.listingsCount || 0} объявл.
        </span>

        <span>
          ★ {Number(user.rating?.average || 0).toFixed(1)}
        </span>

        <span className="font-semibold text-indigo-700">
          <Star size={12} className="inline mr-1" />
          {Number(user.points || 0).toLocaleString("ru-RU")} баллов
        </span>

        <div className="w-full flex items-center gap-2 pt-2 border-t border-gray-100">
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              hasConsent
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {hasConsent ? "Согласие есть" : "Согласия нет"}
          </span>

          <span className="text-gray-400 flex items-center gap-1">
            <CalendarDays size={12} />
            {formatConsentDate(consentDate)}
          </span>
        </div>
      </div>
    </button>
  );
}


export function EmptyUsers() {
  return (
    <div className="py-14 text-center">
      <Users size={35} className="mx-auto text-gray-300 mb-3" />

      <p className="font-semibold text-gray-600">
        Пользователи не найдены
      </p>

      <p className="text-sm text-gray-400 mt-1">
        Измените поисковый запрос
      </p>
    </div>
  );
}

export function UsersPagination({
  currentPage,
  totalPages,
  startItem,
  endItem,
  totalItems,
  onChange,
}) {
  if (totalPages <= 1) return null;

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + index
  );

  return (
    <div className="px-4 sm:px-5 py-3 border-t border-gray-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="text-xs text-gray-500">
        Показано{" "}
        <span className="font-semibold text-gray-800">
          {startItem}–{endItem}
        </span>{" "}
        из{" "}
        <span className="font-semibold text-gray-800">
          {totalItems}
        </span>{" "}
        пользователей
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onChange(currentPage - 1)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Назад
        </button>

        {pageNumbers.map((page) => (
          <button
            type="button"
            key={page}
            onClick={() => onChange(page)}
            className={`w-9 h-9 rounded-lg text-xs font-semibold transition ${
              currentPage === page
                ? "bg-indigo-600 text-white shadow-sm"
                : "border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onChange(currentPage + 1)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Далее
        </button>
      </div>
    </div>
  );
}