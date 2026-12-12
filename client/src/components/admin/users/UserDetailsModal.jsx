
import { Link } from "react-router-dom";

import {
  ShieldCheck,
  Headphones,
  UserCog,
  X,
  Shield,
  Trash2,
  Ban,
  CheckCircle,
  Calendar,
  Star,
  Megaphone,
  LoaderCircle,
  Mail,
  Bell,
  Send,
  ExternalLink,
} from "lucide-react";

const ROLE_ITEMS = [
  {
    key: "admin",
    title: "Администратор",
    description: "Полный доступ к управлению платформой",
    icon: ShieldCheck,
    active: (user) => user.role === "admin",
    color: "red",
  },
  {
    key: "moderator",
    title: "Модератор",
    description: "Модерация объявлений и пользователей",
    icon: Shield,
    active: (user) => user.role === "moderator",
    color: "purple",
    disabled: (user) => user.role === "admin",
  },
  {
    key: "support",
    title: "Оператор поддержки",
    description: "Обработка обращений пользователей",
    icon: Headphones,
    active: (user) => user.isSupport === true,
    color: "emerald",
  },
];

function getRoleNames(user) {
  const roles = [];

  if (user.role === "admin") roles.push("Администратор");
  if (user.role === "moderator") roles.push("Модератор");
  if (user.isSupport) roles.push("Оператор");

  return roles.length ? roles : ["Пользователь"];
}

function RoleControls({ user, loadingAction, onAction }) {
  return (
    <section>
      <div className="mb-3">
        <h3 className="font-bold text-gray-900">Права доступа</h3>
        <p className="text-xs text-gray-500 mt-1">
          Назначайте или снимайте полномочия пользователя
        </p>
      </div>

      <div className="space-y-1.5">
        {ROLE_ITEMS.map((role) => {
          const Icon = role.icon;
          const active = role.active(user);
          const disabled = role.disabled?.(user) || false;
          const loading =
            loadingAction === `${user._id}-${role.key}`;

          return (
            <div
              key={role.key}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition ${
                active
                  ? "bg-indigo-50/60 border-indigo-200"
                  : "bg-white border-gray-200"
              } ${disabled ? "opacity-50" : ""}`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  role.color === "red"
                    ? "bg-red-100 text-red-600"
                    : role.color === "purple"
                      ? "bg-purple-100 text-purple-600"
                      : "bg-emerald-100 text-emerald-600"
                }`}
              >
                <Icon size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-900">
                  {role.title}
                </div>

                <div className="text-xs text-gray-500 mt-0.5">
                  {role.description}
                </div>

                <div
                  className={`text-xs mt-1 font-medium ${
                    active ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  {active ? "Активно" : "Не назначено"}
                </div>
              </div>

              <button
                type="button"
                disabled={disabled || !!loadingAction}
                onClick={() => onAction(role.key)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                  active
                    ? "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
              >
                {loading ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : active ? (
                  "Снять"
                ) : (
                  "Назначить"
                )}
              </button>
            </div>
          );
        })}
      </div>

      {user.role === "admin" && (
        <p className="text-xs text-amber-600 mt-3">
          Администратору нельзя одновременно назначить роль модератора.
        </p>
      )}
    </section>
  );
}

function NotificationSection({ user, disabled, onOpen }) {
  return (
    <section className="flex items-center gap-3 rounded-xl bg-indigo-50/50 px-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
        <Bell size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-slate-900">
          Отправить уведомление
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Личное сообщение: {user.name}
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onOpen}
        className="
          inline-flex shrink-0 items-center justify-center gap-1.5
          rounded-lg bg-indigo-600 px-3 py-2
          text-xs font-semibold text-white
          transition hover:bg-indigo-700
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        <Send size={14} />
        <span className="hidden sm:inline">Написать</span>
      </button>
    </section>
  );
}

function PointsSection({ user, disabled, onOpen }) {
  return (
    <section className="flex items-center gap-3 rounded-xl bg-amber-50/60 px-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
        <Star size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-slate-900">
          Баллы пользователя
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Баланс:{" "}
          <span className="font-bold text-amber-700">
            {Number(user.points || 0).toLocaleString("ru-RU")}
          </span>
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onOpen}
        className="
          inline-flex shrink-0 items-center justify-center gap-1.5
          rounded-lg bg-amber-500 px-3 py-2
          text-xs font-semibold text-white
          transition hover:bg-amber-600
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        <Star size={14} />
        <span className="hidden sm:inline">Управлять</span>
      </button>
    </section>
  );
}
function AccountStatus({ user, loadingAction, onAction }) {
  const blocked = user.isBlocked;
  const loading = loadingAction === `${user._id}-block`;

  const handleClick = () => {
    const action = blocked ? "разблокировать" : "заблокировать";

    if (
      window.confirm(
        `Вы действительно хотите ${action} пользователя ${user.name}?`
      )
    ) {
      onAction("block");
    }
  };

  return (
    <section>
      <h3 className="mb-2 text-sm font-bold text-slate-900">
        Статус аккаунта
      </h3>

      <div
        className={`flex items-center gap-3 rounded-xl px-3 py-3 ${
          blocked ? "bg-red-50/70" : "bg-green-50/70"
        }`}
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            blocked
              ? "bg-red-100 text-red-600"
              : "bg-green-100 text-green-600"
          }`}
        >
          {blocked ? <Ban size={18} /> : <CheckCircle size={18} />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-900">
            {blocked ? "Пользователь заблокирован" : "Аккаунт активен"}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {blocked
              ? "Доступ к аккаунту ограничен"
              : "Пользователь может пользоваться платформой"}
          </div>
        </div>

        <button
          type="button"
          disabled={!!loadingAction}
          onClick={handleClick}
          className={`
            inline-flex shrink-0 items-center justify-center gap-1.5
            rounded-lg px-3 py-2 text-xs font-semibold text-white
            transition disabled:cursor-not-allowed disabled:opacity-50
            ${
              blocked
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }
          `}
        >
          {loading ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <Ban size={14} />
          )}
          <span className="hidden sm:inline">
            {blocked ? "Разблокировать" : "Заблокировать"}
          </span>
        </button>
      </div>
    </section>
  );
}

function DeleteSection({ user, loadingAction, onDelete }) {
  const loading = loadingAction === `${user._id}-delete`;

  return (
    <section className="flex items-center gap-3 rounded-xl bg-red-50/60 px-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
        <Trash2 size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-slate-900">
          Удаление аккаунта
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Необратимое действие
        </p>
      </div>

      <button
        type="button"
        disabled={!!loadingAction}
        onClick={onDelete}
        className="
          inline-flex shrink-0 items-center justify-center gap-1.5
          rounded-lg border border-red-200 bg-white px-3 py-2
          text-xs font-semibold text-red-600
          transition hover:border-red-600 hover:bg-red-600 hover:text-white
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        {loading ? (
          <LoaderCircle size={14} className="animate-spin" />
        ) : (
          <Trash2 size={14} />
        )}
        <span className="hidden sm:inline">Удалить</span>
      </button>
    </section>
  );
}
function UserProfile({ user }) {
  const stats = [
    {
      icon: Megaphone,
      label: "Объявления",
      value: user.listingsCount || 0,
    },
    {
      icon: Star,
      label: "Рейтинг",
      value: Number(user.rating?.average || 0).toFixed(1),
    },
    {
      icon: Calendar,
      label: "Отзывы",
      value: user.rating?.count || 0,
    },
    {
      icon: Star,
      label: "Баллы",
      value: Number(user.points || 0).toLocaleString("ru-RU"),
    },
  ];

  return (
    <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-3">

      {/* Информация о пользователе */}
      <div className="flex items-center gap-3">

        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name || "Пользователь"}
            className="h-11 w-11 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="
            flex h-11 w-11 shrink-0 items-center justify-center
            rounded-xl bg-indigo-50 text-base font-bold text-indigo-700
          ">
            {user.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-slate-900">
            {user.name}
          </h3>

          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Mail size={12} className="shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1">
            {getRoleNames(user).map((role) => (
              <span
                key={role}
                className="
                  rounded-md bg-slate-100 px-2 py-0.5
                  text-[10px] font-semibold text-slate-600
                "
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        {/* Кнопка профиля справа */}
        <Link
          to={`/user/${user._id}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Открыть профиль пользователя"
          className="
            inline-flex shrink-0 items-center gap-1.5
            rounded-lg border border-indigo-100
            bg-indigo-50/70 px-2.5 py-2
            text-xs font-semibold text-indigo-700
            transition hover:border-indigo-200
            hover:bg-indigo-100
          "
        >
          <UserCog size={15} />
          <span className="hidden sm:inline">Профиль</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Компактная статистика */}
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {stats.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="
              min-w-0 rounded-lg bg-slate-50
              px-1.5 py-2 text-center
              transition hover:bg-indigo-50/70
            "
          >
            <div className="flex items-center justify-center gap-1 text-slate-400">
              <Icon size={12} />
              <span className="truncate text-[10px]">{label}</span>
            </div>

            <div className="mt-1 truncate text-sm font-bold text-slate-800">
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Дата регистрации */}
      <div className="mt-2 text-[10px] text-slate-400">
        Регистрация:{" "}
        {user.createdAt
          ? new Date(user.createdAt).toLocaleDateString("ru-RU")
          : "-"}
      </div>
    </div>
  );
}

export default function UserDetailsModal({
  user,
  loadingAction,
  sendingNotification,
  savingPoints,
  onClose,
  onAction,
  onDelete,
  onOpenNotification,
  onOpenPoints,
}) {
  if (!user) return null;

  const isBusy = !!loadingAction;

  return (
    <div
      className="fixed inset-0 z-9999 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="bg-white w-full max-w-lg max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* ШАПКА */}
<div className="
  flex items-center justify-between
  gap-3 px-5 py-3
  bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800 text-white
  shrink-0
">
  <div className="min-w-0">
    <h2 className="text-base font-extrabold tracking-tight">
      Управление пользователем
    </h2>

    <p className="mt-0.5 text-[11px] text-slate-300">
      Профиль, роли и действия
    </p>
  </div>

  <button
    type="button"
    disabled={isBusy}
    onClick={onClose}
    className="
      flex h-9 w-9 shrink-0 items-center justify-center
      rounded-xl text-slate-300
      transition hover:bg-white/10 hover:text-white
      disabled:opacity-40
    "
  >
    <X size={19} />
  </button>
</div>

        <UserProfile user={user} />

        {/* ДЕЙСТВИЯ */}
        <div className="px-4 py-3 overflow-y-auto space-y-4">
          <RoleControls
            user={user}
            loadingAction={loadingAction}
            onAction={onAction}
          />

          <NotificationSection
            user={user}
            disabled={isBusy || sendingNotification}
            onOpen={onOpenNotification}
          />

          <PointsSection
            user={user}
            disabled={isBusy || savingPoints}
            onOpen={onOpenPoints}
          />

          <AccountStatus
            user={user}
            loadingAction={loadingAction}
            onAction={onAction}
          />

          <DeleteSection
            user={user}
            loadingAction={loadingAction}
            onDelete={onDelete}
          />
        </div>

        {/* ПОДВАЛ */}
        <div className="p-4 border-t border-gray-100 shrink-0">
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800 text-white text-sm font-semibold transition disabled:opacity-50"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
