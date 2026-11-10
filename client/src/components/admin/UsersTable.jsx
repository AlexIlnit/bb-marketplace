import { useState } from "react";

import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

import {
  deleteUser,
  toggleUserBlock,
  toggleAdmin,
  toggleSupport,
  toggleModerator,
  sendAdminNotification,
  addUserPoints,
} from "../../api/adminApi";

import {
  ShieldCheck,
  Headphones,
  UserCog,
  X,
  Shield,
  Trash2,
  Ban,
  CheckCircle,
  Search,
  Users,
  Calendar,
  Star,
  Megaphone,
  LoaderCircle,
  Mail,
  ChevronRight,
  Bell,
  Send,
  Plus,
  Minus
} from "lucide-react";

export default function UsersTable({ users, reload, setUsers }) {
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const USERS_PER_PAGE = 25;
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingAction, setLoadingAction] = useState("");

  const [roleFilter, setRoleFilter] = useState("all");

  const [notificationModal, setNotificationModal] = useState(false);

const [notificationTarget, setNotificationTarget] = useState(null);

const [notificationMessage, setNotificationMessage] = useState("");
const [notificationLink, setNotificationLink] = useState("");

const [sendingNotification, setSendingNotification] = useState(false);
const [notificationError, setNotificationError] = useState("");
const [notificationSuccess, setNotificationSuccess] = useState("");

const [pointsModal, setPointsModal] = useState(false);
const [pointsAmount, setPointsAmount] = useState("10");
const [pointsReason, setPointsReason] = useState("");
const [savingPoints, setSavingPoints] = useState(false);
const [pointsError, setPointsError] = useState("");
const [pointsSuccess, setPointsSuccess] = useState("");

const [pointsAction, setPointsAction] = useState("add");

// Открытие окна отправки уведомления
const openNotificationModal = (user = null) => {
  setNotificationTarget(user);

  setNotificationMessage("");
  setNotificationLink("");

  setNotificationError("");
  setNotificationSuccess("");

  setNotificationModal(true);
};

const openPointsModal = () => {
  setPointsAmount("10");
  setPointsReason("");
  setPointsError("");
  setPointsSuccess("");
  setPointsModal(true);
  setPointsAction("add");
};

const handleAddPoints = async () => {
  const amount = Number(pointsAmount);

  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 100000) {
    setPointsError("Введите целое число от 1 до 100000");
    return;
  }

  if (
    pointsAction === "subtract" &&
    amount > Number(selectedUser?.points || 0)
  ) {
    setPointsError("Недостаточно баллов на балансе пользователя");
    return;
  }

  try {
    setSavingPoints(true);
    setPointsError("");
    setPointsSuccess("");

    const signedAmount =
      pointsAction === "subtract" ? -amount : amount;

    const response = await addUserPoints(selectedUser._id, {
      amount: signedAmount,
      reason: pointsReason,
    });

    const updatedUser = response.data.user;

    setSelectedUser(updatedUser);

    setUsers((prev) =>
      prev.map((user) =>
        user._id === updatedUser._id ? updatedUser : user
      )
    );

    setPointsSuccess(
      pointsAction === "add"
        ? `Успешно начислено ${amount} баллов`
        : `Успешно списано ${amount} баллов`
    );

    setPointsAmount("");
    setPointsReason("");
  } catch (error) {
    setPointsError(
      error.response?.data?.message ||
        "Не удалось изменить баланс пользователя"
    );
  } finally {
    setSavingPoints(false);
  }
};

// Отправка уведомления
const handleSendNotification = async () => {
  const message = notificationMessage.trim();

  if (!message) {
    setNotificationError("Введите текст уведомления");
    return;
  }

  if (sendingNotification) return;

  const isBroadcast = !notificationTarget;

  if (
    isBroadcast &&
    !window.confirm(
      "Вы действительно хотите отправить уведомление ВСЕМ пользователям?"
    )
  ) {
    return;
  }

  try {
    setSendingNotification(true);
    setNotificationError("");
    setNotificationSuccess("");

    const response = await sendAdminNotification({
      userId: notificationTarget?._id || null,
      message,
      link: notificationLink.trim(),
    });

    const count = response.data?.sentCount ?? 0;

    setNotificationSuccess(
      `Уведомление успешно отправлено. Получателей: ${count}.`
    );

    setNotificationMessage("");
    setNotificationLink("");

  } catch (error) {
    console.error("SEND ADMIN NOTIFICATION ERROR:", error);

    setNotificationError(
      error?.response?.data?.message ||
        "Не удалось отправить уведомление"
    );
  } finally {
    setSendingNotification(false);
  }
};

  // Статистика
  const admins = users.filter((u) => u.role === "admin").length;

  const moderators = users.filter(
    (u) => u.role === "moderator"
  ).length;

  const operators = users.filter(
    (u) => u.isSupport === true
  ).length;

  const regularUsers = users.filter(
    (u) => u.role !== "admin" && u.role !== "moderator"
  ).length;

  // Поиск
  const filteredUsers = users.filter((u) => {
  const matchesSearch = [u.name, u.email, u._id]
    .join(" ")
    .toLowerCase()
    .includes(search.toLowerCase());

  let matchesRole = true;

  switch (roleFilter) {
    case "admin":
      matchesRole = u.role === "admin";
      break;

    case "moderator":
      matchesRole = u.role === "moderator";
      break;

    case "support":
      matchesRole = u.isSupport === true;
      break;

    case "user":
      matchesRole =
        u.role !== "admin" &&
        u.role !== "moderator" &&
        !u.isSupport;
      break;

    case "blocked":
      matchesRole = u.isBlocked === true;
      break;

    default:
      matchesRole = true;
  }

  return matchesSearch && matchesRole;
});


  // ПАГИНАЦИЯ
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);

  // Безопасная текущая страница
  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  // Пользователи текущей страницы
  const paginatedUsers = filteredUsers.slice(
    (safeCurrentPage - 1) * USERS_PER_PAGE,
    safeCurrentPage * USERS_PER_PAGE
  );

  // Диапазон отображаемых записей
  const startItem =
    filteredUsers.length === 0
      ? 0
      : (safeCurrentPage - 1) * USERS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * USERS_PER_PAGE,
    filteredUsers.length
  );

  // Переключение страниц
  const changePage = (page) => {
    setCurrentPage(
      Math.max(1, Math.min(page, Math.max(totalPages, 1)))
    );
  };

  // Номера страниц
  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, i) =>
      Math.max(1, Math.min(safeCurrentPage - 2, totalPages - 4)) + i
  );


  // Обновление пользователя
  const updateUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u._id === updatedUser._id ? updatedUser : u
      )
    );

    setSelectedUser((prev) =>
      prev?._id === updatedUser._id ? updatedUser : prev
    );
  };

  // Изменение ролей и блокировки
  const handleAction = async (action) => {
    if (!selectedUser || loadingAction) return;

    const user = selectedUser;
    const key = `${user._id}-${action}`;

    try {
      setLoadingAction(key);

      let res;

      switch (action) {
        case "admin":
          res = await toggleAdmin(user._id);
          break;

        case "moderator":
          res = await toggleModerator(user._id);
          break;

        case "support":
          res = await toggleSupport(user._id);
          break;

        case "block":
          res = await toggleUserBlock(user._id);
          break;

        default:
          return;
      }

      updateUser(res.data);
    } catch (error) {
      console.error("USER ACTION ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось выполнить действие"
      );
    } finally {
      setLoadingAction("");
    }
  };

  // Удаление пользователя
  const handleDelete = async () => {
    if (!selectedUser || loadingAction) return;

    const user = selectedUser;

    const ok = window.confirm(
      `Вы действительно хотите удалить пользователя ${user.name}?\n\nЭто действие нельзя отменить.`
    );

    if (!ok) return;

    try {
      setLoadingAction(`${user._id}-delete`);

      await deleteUser(user._id);

      setUsers((prev) =>
        prev.filter((u) => u._id !== user._id)
      );

      setSelectedUser(null);

      await reload();
    } catch (error) {
      console.error("DELETE USER ERROR:", error);

      alert(
        error?.response?.data?.message ||
          "Не удалось удалить пользователя"
      );
    } finally {
      setLoadingAction("");
    }
  };

  // Роли
  const roleItems = [
    {
      key: "admin",
      title: "Администратор",
      description: "Полный доступ к управлению платформой",
      icon: ShieldCheck,
      active: (u) => u.role === "admin",
      color: "red",
    },
    {
      key: "moderator",
      title: "Модератор",
      description: "Модерация объявлений и пользователей",
      icon: Shield,
      active: (u) => u.role === "moderator",
      color: "purple",
      disabled: (u) => u.role === "admin",
    },
    {
      key: "support",
      title: "Оператор поддержки",
      description: "Обработка обращений пользователей",
      icon: Headphones,
      active: (u) => u.isSupport === true,
      color: "emerald",
    },
  ];

  const currentRoleNames = (u) => {
    const roles = [];

    if (u.role === "admin") roles.push("Администратор");
    if (u.role === "moderator") roles.push("Модератор");
    if (u.isSupport) roles.push("Оператор");

    return roles.length ? roles : ["Пользователь"];
  };

  return (
    <div className="space-y-5">

      {/* СТАТИСТИКА */}

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">

        <StatCard
          title="Всего пользователей"
          value={users.length}
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Администраторы"
          value={admins}
          icon={ShieldCheck}
          color="red"
        />

        <StatCard
          title="Модераторы"
          value={moderators}
          icon={Shield}
          color="purple"
        />

        <StatCard
          title="Операторы"
          value={operators}
          icon={Headphones}
          color="emerald"
        />

        <StatCard
          title="Обычные"
          value={regularUsers}
          icon={Users}
          color="gray"
        />

        <StatCard
          title="Найдено"
          value={filteredUsers.length}
          icon={Search}
          color="blue"
        />

      </div>

      {/* СПИСОК ПОЛЬЗОВАТЕЛЕЙ */}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

        {/* ПОИСК И ЗАГОЛОВОК */}

        <div className="p-4 border-b border-gray-100 space-y-4">

  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

    <div>
      <h2 className="text-lg font-bold text-gray-900">
        Пользователи
      </h2>

      <p className="text-xs text-gray-500 mt-1">
        Управление аккаунтами и правами доступа
      </p>
    </div>

    <div className="relative w-full sm:max-w-xs">

      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <input
        type="text"
        name="search"
        value={search}
        onChange={(e) => {setSearch(e.target.value);setCurrentPage(1);}}
        placeholder="Имя, email или ID..."
        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-indigo-500 transition"
      />

    </div>
    <button
  onClick={() => openNotificationModal(null)}
  className="
    inline-flex items-center justify-center gap-2
    px-4 py-2.5 rounded-xl
    bg-indigo-600 hover:bg-indigo-700
    text-white text-sm font-semibold
    shadow-sm transition shrink-0
  "
>
  <Bell size={17} />
  Уведомить всех
</button>

  </div>

  {/* ФИЛЬТР ПО РОЛЯМ */}

  <div className="flex flex-wrap items-center gap-2">

    <span className="text-xs font-semibold text-gray-500 mr-1">
      Роль:
    </span>

    {[
      { value: "all", label: "Все", count: users.length },
      { value: "admin", label: "Администраторы", count: admins },
      { value: "moderator", label: "Модераторы", count: moderators },
      { value: "support", label: "Операторы", count: operators },
      { value: "user", label: "Пользователи", count: regularUsers },
      {
        value: "blocked",
        label: "Заблокированные",
        count: users.filter((u) => u.isBlocked).length,
      },
    ].map((item) => (

      <button
        key={item.value}
        onClick={() => { setRoleFilter(item.value); setCurrentPage(1);}}
        className={`px-3 py-2 rounded-lg text-xs font-semibold border transition flex items-center gap-2 ${
          roleFilter === item.value
            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
            : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
        }`}
      >
        {item.label}

        <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
          roleFilter === item.value
            ? "bg-white/20 text-white"
            : "bg-gray-100 text-gray-500"
        }`}>
          {item.count}
        </span>

      </button>

    ))}

  </div>

</div>

        {/* ЗАГОЛОВОК ТАБЛИЦЫ */}

<div className="hidden md:grid grid-cols-[minmax(180px,1.5fr)_minmax(130px,1fr)_80px_90px_90px_90px_24px] gap-3 px-5 py-3 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wide">
  <div>Пользователь</div>
  <div>Роли</div>
  <div>Статус</div>
  <div>Объявления</div>
  <div>Рейтинг</div>
  <div>Баллы</div>
  <div></div>
</div>

        {/* СТРОКИ */}

        {/* СТРОКИ */}

<div className="divide-y divide-gray-100">

  {paginatedUsers.map((u) => (

    <button
      type="button"
      key={u._id}
      onClick={() => setSelectedUser(u)}
      className="
        w-full text-left
        grid grid-cols-1
        md:grid-cols-[minmax(180px,1.5fr)_minmax(130px,1fr)_80px_90px_90px_90px_24px]
        gap-3 items-center
        px-4 md:px-5 py-3
        hover:bg-gray-50 transition group
      "
    >

      {/* ПОЛЬЗОВАТЕЛЬ */}

      <div className="flex items-center gap-3 min-w-0">

        {u.avatar ? (
          <img
            src={u.avatar}
            alt={u.name}
            className="w-10 h-10 rounded-full object-cover shrink-0 border border-gray-100"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold shrink-0">
            {u.name?.charAt(0)?.toUpperCase() || "?"}
          </div>
        )}

        <div className="min-w-0">

          <div className="font-semibold text-sm text-gray-900 truncate">
            {u.name}
          </div>

          <div className="text-xs text-gray-500 truncate">
            {u.email}
          </div>

          <div className="md:hidden flex flex-wrap gap-1 mt-1.5">
            {currentRoleNames(u).map((role) => (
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

        {u.role === "admin" && (
          <RoleBadge color="red">Админ</RoleBadge>
        )}

        {u.role === "moderator" && (
          <RoleBadge color="purple">Модератор</RoleBadge>
        )}

        {u.isSupport && (
          <RoleBadge color="emerald">Оператор</RoleBadge>
        )}

        {u.role !== "admin" &&
          u.role !== "moderator" &&
          !u.isSupport && (
            <RoleBadge color="blue">Пользователь</RoleBadge>
          )}

      </div>

      {/* СТАТУС */}

      <div className="hidden md:block">
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${
            u.isBlocked
              ? "bg-red-50 text-red-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          {u.isBlocked ? "Блок" : "Активен"}
        </span>
      </div>

      {/* ОБЪЯВЛЕНИЯ */}

      <div className="hidden md:block text-sm font-semibold text-gray-700">
        {u.listingsCount || 0}
      </div>

      {/* РЕЙТИНГ */}

      <div className="hidden md:block text-sm text-gray-700 whitespace-nowrap">
        <span className="text-yellow-500">★</span>{" "}
        {Number(u.rating?.average || 0).toFixed(1)}
        <span className="text-xs text-gray-400 ml-1">
          ({u.rating?.count || 0})
        </span>
      </div>

      {/* БАЛЛЫ */}

      <div className="hidden md:flex items-center gap-1.5 text-sm font-bold text-indigo-700 whitespace-nowrap">
        <Star size={14} className="text-indigo-500 shrink-0" />
        {Number(u.points || 0).toLocaleString("ru-RU")}
      </div>

      {/* ПЕРЕХОД */}

      <div className="flex items-center justify-end">
        <ChevronRight
          size={19}
          className="text-gray-300 group-hover:text-indigo-600 transition"
        />
      </div>

      {/* МОБИЛЬНАЯ ИНФОРМАЦИЯ */}

      <div className="md:hidden flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 -mt-1">

        <span>
          {u.isBlocked ? (
            <span className="text-red-600">Заблокирован</span>
          ) : (
            <span className="text-green-600">Активен</span>
          )}
          {" · "}
          {u.listingsCount || 0} объявл.
        </span>

        <span>
          ★ {Number(u.rating?.average || 0).toFixed(1)}
        </span>

        <span className="font-semibold text-indigo-700">
          <Star size={12} className="inline mr-1" />
          {Number(u.points || 0).toLocaleString("ru-RU")} баллов
        </span>

      </div>

    </button>

  ))}

  {filteredUsers.length === 0 && (
    <div className="py-14 text-center">

      <Users
        size={35}
        className="mx-auto text-gray-300 mb-3"
      />

      <p className="font-semibold text-gray-600">
        Пользователи не найдены
      </p>

      <p className="text-sm text-gray-400 mt-1">
        Измените поисковый запрос
      </p>

    </div>
  )}

</div>

{/* ПАГИНАЦИЯ */}

{totalPages > 1 && (
  <div className="px-4 sm:px-5 py-3 border-t border-gray-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">

    <div className="text-xs text-gray-500">
      Показано{" "}
      <span className="font-semibold text-gray-800">
        {startItem}–{endItem}
      </span>{" "}
      из{" "}
      <span className="font-semibold text-gray-800">
        {filteredUsers.length}
      </span>{" "}
      пользователей
    </div>

    <div className="flex items-center gap-1.5">

      <button
        type="button"
        disabled={safeCurrentPage === 1}
        onClick={() => changePage(safeCurrentPage - 1)}
        className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        Назад
      </button>

      {pageNumbers.map((page) => (
        <button
          type="button"
          key={page}
          onClick={() => changePage(page)}
          className={`w-9 h-9 rounded-lg text-xs font-semibold transition ${
            safeCurrentPage === page
              ? "bg-indigo-600 text-white shadow-sm"
              : "border border-gray-200 text-gray-600 hover:bg-gray-50"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={safeCurrentPage === totalPages}
        onClick={() => changePage(safeCurrentPage + 1)}
        className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        Далее
      </button>

    </div>

  </div>
)}

        {/* ПОДВАЛ */}

        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">

          <span>
             Пользователи: {startItem}–{endItem} из {filteredUsers.length}
          </span>

          <span>
            Нажмите на пользователя для управления
          </span>

        </div>

      </div>

      {/* МОДАЛЬНОЕ ОКНО УВЕДОМЛЕНИЯ */}
{notificationModal && (
  <div
    className="
      fixed inset-0 z-110
      bg-gray-950/60 backdrop-blur-sm
      flex items-center justify-center p-3 sm:p-5
    "
    onClick={() => {
      if (!sendingNotification) {
        setNotificationModal(false);
      }
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="
        bg-white w-full max-w-md
        rounded-2xl shadow-2xl overflow-hidden
      "
    >
      {/* Заголовок */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg text-gray-900">
            Новое уведомление
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            {notificationTarget
              ? `Получатель: ${notificationTarget.name}`
              : "Массовая рассылка всем пользователям"}
          </p>
        </div>

        <button
          disabled={sendingNotification}
          onClick={() => setNotificationModal(false)}
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </div>

      {/* Форма */}
      <div className="p-5 space-y-4">
        {/* Получатель */}
        <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
            {notificationTarget ? (
              <UserCog size={18} />
            ) : (
              <Users size={18} />
            )}
          </div>

          <div>
            <div className="text-xs text-gray-500">
              Получатель
            </div>

            <div className="text-sm font-semibold text-gray-900">
              {notificationTarget
                ? notificationTarget.name
                : "Все пользователи"}
            </div>
          </div>
        </div>

        {/* Текст */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Текст уведомления *
          </label>

          <textarea
            value={notificationMessage}
            onChange={(e) => setNotificationMessage(e.target.value)}
            placeholder="Введите текст уведомления..."
            rows={5}
            maxLength={1000}
            disabled={sendingNotification}
            className="
              w-full px-4 py-3 rounded-xl
              border border-gray-200
              bg-gray-50 focus:bg-white
              focus:border-indigo-500
              outline-none resize-none
              text-sm transition
              disabled:opacity-50
            "
          />

          <div className="text-right text-xs text-gray-400 mt-1">
            {notificationMessage.length}/1000
          </div>
        </div>

        {/* Ссылка */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Ссылка для перехода
            <span className="font-normal text-gray-400 ml-1">
              (необязательно)
            </span>
          </label>

          <input
            type="text"
            value={notificationLink}
            onChange={(e) => setNotificationLink(e.target.value)}
            placeholder="/profile или /favorites"
            maxLength={500}
            disabled={sendingNotification}
            className="
              w-full px-4 py-3 rounded-xl
              border border-gray-200
              bg-gray-50 focus:bg-white
              focus:border-indigo-500
              outline-none text-sm transition
              disabled:opacity-50
            "
          />
        </div>

        {/* Ошибка */}
        {notificationError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {notificationError}
          </div>
        )}

        {/* Успех */}
        {notificationSuccess && (
          <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
            <CheckCircle size={18} />
            {notificationSuccess}
          </div>
        )}

        {/* Кнопки */}
        <div className="flex gap-2 pt-1">
          <button
            disabled={sendingNotification}
            onClick={() => setNotificationModal(false)}
            className="
              flex-1 py-3 rounded-xl
              bg-gray-100 hover:bg-gray-200
              text-gray-700 text-sm font-semibold
              transition disabled:opacity-50
            "
          >
            Отмена
          </button>

          <button
            disabled={
              sendingNotification ||
              !notificationMessage.trim()
            }
            onClick={handleSendNotification}
            className="
              flex-1 py-3 rounded-xl
              bg-indigo-600 hover:bg-indigo-700
              text-white text-sm font-semibold
              flex items-center justify-center gap-2
              transition disabled:opacity-50
            "
          >
            {sendingNotification ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Send size={17} />
            )}

            {sendingNotification
              ? "Отправка..."
              : "Отправить"}
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* МОДАЛЬНОЕ ОКНО НАЧИСЛЕНИЯ БАЛЛОВ */}

{pointsModal && selectedUser && (
  <div
    className="fixed inset-0 z-120 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    onClick={() => {
      if (!savingPoints) setPointsModal(false);
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
    >
      {/* Заголовок */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg text-gray-900">
            Начисление баллов
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Пользователь: {selectedUser.name}
          </p>
        </div>

        <button
          disabled={savingPoints}
          onClick={() => setPointsModal(false)}
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Текущий баланс */}
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500">
              Текущий баланс
            </div>
            <div className="text-2xl font-bold text-amber-700 mt-1">
              {Number(selectedUser.points || 0).toLocaleString("ru-RU")}
            </div>
          </div>

          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Star size={22} />
          </div>
        </div>
<div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl">
  <button
    type="button"
    onClick={() => {
      setPointsAction("add");
      setPointsError("");
      setPointsSuccess("");
    }}
    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
      pointsAction === "add"
        ? "bg-white text-emerald-700 shadow-sm"
        : "text-gray-500 hover:text-gray-700"
    }`}
  >
    <Plus size={16} />
    Начислить
  </button>

  <button
    type="button"
    onClick={() => {
      setPointsAction("subtract");
      setPointsError("");
      setPointsSuccess("");
    }}
    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
      pointsAction === "subtract"
        ? "bg-white text-red-600 shadow-sm"
        : "text-gray-500 hover:text-gray-700"
    }`}
  >
    <Minus size={16} />
    Списать
  </button>
</div>
        {/* Количество */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
  {pointsAction === "add"
    ? "Количество баллов для начисления"
    : "Количество баллов для списания"}
</label>

          

          <input
            type="number"
            min="1"
            max="100000"
            step="1"
            value={pointsAmount}
            onChange={(e) => setPointsAmount(e.target.value)}
            disabled={savingPoints}
            placeholder="Например, 100"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-amber-500 outline-none text-lg font-semibold transition disabled:opacity-50"
          />

          <p className="text-xs text-gray-400 mt-2">
  {pointsAction === "add"
    ? "Можно начислить от 1 до 100 000 баллов."
    : `Можно списать от 1 до ${Number(selectedUser.points || 0).toLocaleString("ru-RU")} баллов.`}
</p>
        </div>

        

        {/* Предварительный результат */}
        {Number.isSafeInteger(Number(pointsAmount)) &&
  Number(pointsAmount) > 0 &&
  Number(pointsAmount) <= 100000 && (
    <div
      className={`rounded-xl p-3 text-sm ${
        pointsAction === "add"
          ? "bg-emerald-50 text-emerald-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      <div className="flex justify-between items-center gap-2">
        <span>
          {pointsAction === "add" ? "Будет начислено:" : "Будет списано:"}
        </span>
        <strong>
          {pointsAction === "subtract" ? "−" : "+"}
          {Number(pointsAmount).toLocaleString("ru-RU")} баллов
        </strong>
      </div>

      <div className="flex justify-between items-center gap-2 mt-2">
        <span>Баланс после операции:</span>
        <strong>
          {(
            Number(selectedUser.points || 0) +
            (pointsAction === "subtract" ? -1 : 1) *
              Number(pointsAmount)
          ).toLocaleString("ru-RU")} баллов
        </strong>
      </div>

      {pointsAction === "subtract" &&
        Number(pointsAmount) > Number(selectedUser.points || 0) && (
          <p className="mt-2 font-medium">
            Недостаточно баллов для списания.
          </p>
        )}
    </div>
  )}

        {pointsError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {pointsError}
          </div>
        )}

        {pointsSuccess && (
          <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
            <CheckCircle size={18} />
            {pointsSuccess}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          <button
            disabled={savingPoints}
            onClick={() => setPointsModal(false)}
            className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition disabled:opacity-50"
          >
            Закрыть
          </button>

          <button
            disabled={
  savingPoints ||
  !Number(pointsAmount) ||
  Number(pointsAmount) <= 0 ||
  (pointsAction === "subtract" &&
    Number(pointsAmount) > Number(selectedUser?.points || 0))
}
            onClick={handleAddPoints}
            className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {savingPoints ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Star size={17} />
            )}

            {savingPoints
  ? "Обработка..."
  : pointsAction === "add"
    ? "Начислить баллы"
    : "Списать баллы"}
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      {/* ЕДИНОЕ МОДАЛЬНОЕ ОКНО */}

      {selectedUser && (

        <div
          className="fixed inset-0 z-100 bg-gray-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => {
            if (!loadingAction) setSelectedUser(null);
          }}
        >

          <div
            onClick={(e) => e.stopPropagation()}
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
                disabled={!!loadingAction}
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 disabled:opacity-40"
              >
                <X size={21} />
              </button>

            </div>

            {/* ПРОФИЛЬ */}

            <div className="p-5 bg-gray-50 border-b border-gray-100 shrink-0">

              <div className="flex items-center gap-4">

                {selectedUser.avatar ? (
                  <img
                    src={selectedUser.avatar}
                    alt={selectedUser.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl font-bold">
                    {selectedUser.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                )}

                <div className="min-w-0 flex-1">

                  <h3 className="font-bold text-lg text-gray-900 truncate">
                    {selectedUser.name}
                  </h3>

                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1 min-w-0">
                    <Mail size={14} className="shrink-0" />
                    <span className="truncate">
                      {selectedUser.email}
                    </span>
                  </div>
                  

                  <div className="flex flex-wrap gap-1 mt-2">

                    {currentRoleNames(selectedUser).map((role) => (
                      <span
                        key={role}
                        className="px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700"
                      >
                        {role}
                      </span>
                    ))}

                  </div>
                  <Link
  to={`/user/${selectedUser._id}`}
  target="_blank"
  rel="noopener noreferrer"
  className="
    mt-4 w-full
    inline-flex items-center justify-center gap-2
    rounded-xl border border-indigo-200
    bg-white px-4 py-3
    text-sm font-semibold text-indigo-700
    transition
    hover:bg-indigo-50 hover:border-indigo-300
  "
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
                  value={selectedUser.listingsCount || 0}
                />

                <InfoBox
                  icon={Star}
                  label="Рейтинг"
                  value={Number(selectedUser.rating?.average || 0).toFixed(1)}
                />

                <InfoBox
                  icon={Calendar}
                  label="Отзывы"
                  value={selectedUser.rating?.count || 0}
                />

                <InfoBox
  icon={Star}
  label="Баллы"
  value={Number(selectedUser.points || 0).toLocaleString("ru-RU")}
/>

              </div>

              {/* <div className="mt-3 text-xs text-gray-500 break-all">
                ID: {selectedUser._id}
              </div> */}

              <div className="mt-1 text-xs text-gray-500">
                Регистрация:{" "}
                {selectedUser.createdAt
                  ? new Date(selectedUser.createdAt).toLocaleString("ru-RU")
                  : "-"}
              </div>

            </div>

            {/* ОСНОВНАЯ ЧАСТЬ */}

            <div className="p-5 overflow-y-auto space-y-5">

              {/* УПРАВЛЕНИЕ РОЛЯМИ */}

              <section>

                <div className="mb-3">
                  <h3 className="font-bold text-gray-900">
                    Права доступа
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Назначайте или снимайте полномочия пользователя
                  </p>
                </div>

                <div className="space-y-2">

                  {roleItems.map((role) => {

                    const Icon = role.icon;
                    const active = role.active(selectedUser);
                    const disabled = role.disabled?.(selectedUser) || false;

                    const loading =
                      loadingAction === `${selectedUser._id}-${role.key}`;

                    return (

                      <div
                        key={role.key}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                          active
                            ? "bg-indigo-50/60 border-indigo-200"
                            : "bg-white border-gray-200"
                        } ${disabled ? "opacity-50" : ""}`}
                      >

                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          role.color === "red"
                            ? "bg-red-100 text-red-600"
                            : role.color === "purple"
                            ? "bg-purple-100 text-purple-600"
                            : "bg-emerald-100 text-emerald-600"
                        }`}>
                          <Icon size={20} />
                        </div>

                        <div className="flex-1 min-w-0">

                          <div className="text-sm font-semibold text-gray-900">
                            {role.title}
                          </div>

                          <div className="text-xs text-gray-500 mt-0.5">
                            {role.description}
                          </div>

                          <div className={`text-xs mt-1 font-medium ${
                            active
                              ? "text-green-600"
                              : "text-gray-400"
                          }`}>
                            {active ? "Активно" : "Не назначено"}
                          </div>

                        </div>

                        <button
                          disabled={disabled || !!loadingAction}
                          onClick={() => handleAction(role.key)}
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

                {selectedUser.role === "admin" && (
                  <p className="text-xs text-amber-600 mt-3">
                    Администратору нельзя одновременно назначить роль модератора.
                  </p>
                )}

              </section>

              {/* УВЕДОМЛЕНИЕ ПОЛЬЗОВАТЕЛЮ */}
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
        Отправить личное уведомление пользователю
        {` ${selectedUser.name}`}
      </p>
    </div>
  </div>

  <button
    disabled={!!loadingAction || sendingNotification}
    onClick={() => openNotificationModal(selectedUser)}
    className="
      w-full mt-3 py-2.5 rounded-xl
      bg-indigo-600 hover:bg-indigo-700
      text-white text-sm font-semibold
      flex items-center justify-center gap-2
      transition disabled:opacity-50
    "
  >
    <Send size={17} />
    Написать уведомление
  </button>
</section>

{/* НАЧИСЛЕНИЕ БАЛЛОВ */}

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
          {Number(selectedUser.points || 0).toLocaleString("ru-RU")}
        </span>
      </p>
    </div>
  </div>

  <button
    disabled={!!loadingAction || savingPoints}
    onClick={openPointsModal}
    className="w-full mt-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
  >
    <Star size={17} />
    Баллы: управление
  </button>
</section>

              {/* СТАТУС АККАУНТА */}

              <section>

                <h3 className="font-bold text-gray-900 mb-3">
                  Статус аккаунта
                </h3>

                <div className={`flex items-center justify-between p-4 rounded-xl border ${
                  selectedUser.isBlocked
                    ? "bg-red-50 border-red-200"
                    : "bg-green-50 border-green-200"
                }`}>

                  <div className="flex items-center gap-3">

                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      selectedUser.isBlocked
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-600"
                    }`}>
                      {selectedUser.isBlocked ? (
                        <Ban size={20} />
                      ) : (
                        <CheckCircle size={20} />
                      )}
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-gray-900">
                        {selectedUser.isBlocked
                          ? "Пользователь заблокирован"
                          : "Аккаунт активен"}
                      </div>

                      <div className="text-xs text-gray-500 mt-1">
                        {selectedUser.isBlocked
                          ? "Доступ к аккаунту ограничен"
                          : "Пользователь может пользоваться платформой"}
                      </div>
                    </div>

                  </div>

                </div>

                <button
                  disabled={!!loadingAction}
                  onClick={() => {
                    const action = selectedUser.isBlocked
                      ? "разблокировать"
                      : "заблокировать";

                    if (
                      window.confirm(
                        `Вы действительно хотите ${action} пользователя ${selectedUser.name}?`
                      )
                    ) {
                      handleAction("block");
                    }
                  }}
                  className={`w-full mt-3 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 ${
                    selectedUser.isBlocked
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  }`}
                >
                  {loadingAction === `${selectedUser._id}-block` ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Ban size={17} />
                  )}

                  {selectedUser.isBlocked
                    ? "Разблокировать пользователя"
                    : "Заблокировать пользователя"}
                </button>

              </section>

              {/* УДАЛЕНИЕ */}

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
                  disabled={!!loadingAction}
                  onClick={handleDelete}
                  className="w-full mt-3 py-2.5 rounded-xl border border-red-200 bg-white hover:bg-red-600 hover:text-white hover:border-red-600 text-red-600 text-sm font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loadingAction === `${selectedUser._id}-delete` ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Trash2 size={17} />
                  )}

                  Удалить пользователя
                </button>

              </section>

            </div>

            {/* ПОДВАЛ */}

            <div className="p-4 border-t border-gray-100 shrink-0">

              <button
                disabled={!!loadingAction}
                onClick={() => setSelectedUser(null)}
                className="w-full py-3 rounded-xl bg-gray-900 hover:bg-black text-white text-sm font-semibold transition disabled:opacity-50"
              >
                Закрыть
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
    
  );
  
}

// СТАТИСТИКА

function StatCard({ title, value, icon: Icon, color }) {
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

        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${colors[color]}`}>
          <Icon size={16} />
        </div>

      </div>

      <div className="text-2xl font-bold text-gray-900 mt-2 tabular-nums">
        {value}
      </div>

    </div>
  );
}

// БЕЙДЖИ

function RoleBadge({ children, color }) {
  const colors = {
    red: "bg-red-50 text-red-700",
    purple: "bg-purple-50 text-purple-700",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
  };

  return (
    <span className={`px-2 py-1 rounded-md text-[10px] font-semibold whitespace-nowrap ${colors[color]}`}>
      {children}
    </span>
  );
}

// ИНФОРМАЦИЯ В ПРОФИЛЕ

function InfoBox({ icon: Icon, label, value }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 min-w-0">

      <div className="flex items-center gap-1.5 text-gray-400">
        <Icon size={14} />
        <span className="text-[10px] truncate">
          {label}
        </span>
      </div>

      <div className="font-bold text-gray-900 text-lg mt-1">
        {value}
      </div>

    </div>
  );
}