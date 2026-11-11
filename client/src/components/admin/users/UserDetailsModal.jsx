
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

import { InfoBox } from "./UserTableParts";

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

      <div className="space-y-2">
        {ROLE_ITEMS.map((role) => {
          const Icon = role.icon;
          const active = role.active(user);
          const disabled = role.disabled?.(user) || false;
          const loading =
            loadingAction === `${user._id}-${role.key}`;

          return (
            <div
              key={role.key}
              className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                active
                  ? "bg-indigo-50/60 border-indigo-200"
                  : "bg-white border-gray-200"
              } ${disabled ? "opacity-50" : ""}`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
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
    <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
          <Bell size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900">
            Отправить уведомление
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            Личное уведомление пользователю {user.name}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onOpen}
        className="w-full mt-3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
      >
        <Send size={17} />
        Написать уведомление
      </button>
    </section>
  );
}

function PointsSection({ user, disabled, onOpen }) {
  return (
    <section className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <Star size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-gray-900">
            Баллы пользователя
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            Текущий баланс:{" "}
            <span className="font-bold text-amber-700">
              {Number(user.points || 0).toLocaleString("ru-RU")}
            </span>
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onOpen}
        className="w-full mt-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
      >
        <Star size={17} />
        Баллы: управление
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
      <h3 className="font-bold text-gray-900 mb-3">
        Статус аккаунта
      </h3>

      <div
        className={`flex items-center justify-between p-4 rounded-xl border ${
          blocked
            ? "bg-red-50 border-red-200"
            : "bg-green-50 border-green-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              blocked
                ? "bg-red-100 text-red-600"
                : "bg-green-100 text-green-600"
            }`}
          >
            {blocked ? <Ban size={20} /> : <CheckCircle size={20} />}
          </div>

          <div>
            <div className="text-sm font-semibold text-gray-900">
              {blocked
                ? "Пользователь заблокирован"
                : "Аккаунт активен"}
            </div>

            <div className="text-xs text-gray-500 mt-1">
              {blocked
                ? "Доступ к аккаунту ограничен"
                : "Пользователь может пользоваться платформой"}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!!loadingAction}
        onClick={handleClick}
        className={`w-full mt-3 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 ${
          blocked
            ? "bg-green-600 hover:bg-green-700 text-white"
            : "bg-red-600 hover:bg-red-700 text-white"
        }`}
      >
        {loading ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : (
          <Ban size={17} />
        )}

        {blocked
          ? "Разблокировать пользователя"
          : "Заблокировать пользователя"}
      </button>
    </section>
  );
}

function DeleteSection({ user, loadingAction, onDelete }) {
  const loading = loadingAction === `${user._id}-delete`;

  return (
    <section className="border border-red-100 bg-red-50/50 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 bg-red-100 text-red-600 rounded-lg flex items-center justify-center shrink-0">
          <Trash2 size={18} />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-bold text-gray-900">
            Удаление аккаунта
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            Удаление пользователя является необратимым действием.
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={!!loadingAction}
        onClick={onDelete}
        className="w-full mt-3 py-2.5 rounded-xl border border-red-200 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 text-red-600 text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : (
          <Trash2 size={17} />
        )}

        Удалить пользователя
      </button>
    </section>
  );
}

function UserProfile({ user }) {
  return (
    <div className="p-5 bg-gray-50 border-b border-gray-100 shrink-0">
      <div className="flex items-center gap-4">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name || "Пользователь"}
            className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl font-bold">
            {user.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-lg text-gray-900 truncate">
            {user.name}
          </h3>

          <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1 min-w-0">
            <Mail size={14} className="shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>

          <div className="flex flex-wrap gap-1 mt-2">
            {getRoleNames(user).map((role) => (
              <span
                key={role}
                className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700"
              >
                {role}
              </span>
            ))}
          </div>

          <Link
            to={`/user/${user._id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 hover:border-indigo-300"
          >
            <UserCog size={17} />
            Открыть профиль пользователя
            <ExternalLink size={15} className="ml-auto" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-5">
        <InfoBox
          icon={Megaphone}
          label="Объявления"
          value={user.listingsCount || 0}
        />

        <InfoBox
          icon={Star}
          label="Рейтинг"
          value={Number(user.rating?.average || 0).toFixed(1)}
        />

        <InfoBox
          icon={Calendar}
          label="Отзывы"
          value={user.rating?.count || 0}
        />

        <InfoBox
          icon={Star}
          label="Баллы"
          value={Number(user.points || 0).toLocaleString("ru-RU")}
        />
      </div>

      <div className="mt-3 text-xs text-gray-500">
        Регистрация:{" "}
        {user.createdAt
          ? new Date(user.createdAt).toLocaleString("ru-RU")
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
      className="fixed inset-0 z-100 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="bg-white w-full max-w-lg max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* ШАПКА */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-bold text-lg text-gray-900">
              Управление пользователем
            </h2>

            <p className="text-xs text-gray-500 mt-0.5">
              Профиль, роли и действия
            </p>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 disabled:opacity-40"
          >
            <X size={21} />
          </button>
        </div>

        <UserProfile user={user} />

        {/* ДЕЙСТВИЯ */}
        <div className="p-5 overflow-y-auto space-y-5">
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
            className="w-full py-3 rounded-xl bg-gray-900 hover:bg-black text-white text-sm font-semibold transition disabled:opacity-50"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
