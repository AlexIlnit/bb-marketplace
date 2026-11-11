import { useMemo, useState } from "react";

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
  Shield,
  Search,
  Users,
  Bell,
} from "lucide-react";

import {
  StatCard,
  InfoBox,
  UserRow,
  EmptyUsers,
  UsersPagination,
} from "./users/UserTableParts";

import {
  NotificationModal,
  PointsModal,
} from "./users/UserActionModals";

import UserDetailsModal from "./users/UserDetailsModal";

const USERS_PER_PAGE = 25;

function getRoleNames(user) {
  const roles = [];

  if (user.role === "admin") roles.push("Администратор");
  if (user.role === "moderator") roles.push("Модератор");
  if (user.isSupport) roles.push("Оператор");

  return roles.length ? roles : ["Пользователь"];
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback;
}

export default function UsersTable({ users = [], reload, setUsers }) {
  // Поиск, фильтры и пагинация
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Выбранный пользователь и выполняемое действие
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingAction, setLoadingAction] = useState("");

  // Уведомления
  const [notificationModal, setNotificationModal] = useState(false);
  const [notificationTarget, setNotificationTarget] = useState(null);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationLink, setNotificationLink] = useState("");
  const [sendingNotification, setSendingNotification] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [notificationSuccess, setNotificationSuccess] = useState("");

  // Баллы
  const [pointsModal, setPointsModal] = useState(false);
  const [pointsAmount, setPointsAmount] = useState("10");
  const [pointsReason, setPointsReason] = useState("");
  const [pointsAction, setPointsAction] = useState("add");
  const [savingPoints, setSavingPoints] = useState(false);
  const [pointsError, setPointsError] = useState("");
  const [pointsSuccess, setPointsSuccess] = useState("");

  // Статистика
  const stats = useMemo(() => {
    const admins = users.filter((user) => user.role === "admin").length;
    const moderators = users.filter(
      (user) => user.role === "moderator"
    ).length;
    const operators = users.filter(
      (user) => user.isSupport === true
    ).length;

    // Операторы не входят в число обычных пользователей.
    const regularUsers = users.filter(
      (user) =>
        user.role !== "admin" &&
        user.role !== "moderator" &&
        !user.isSupport
    ).length;

    const blocked = users.filter(
      (user) => user.isBlocked === true
    ).length;

    return {
      admins,
      moderators,
      operators,
      regularUsers,
      blocked,
    };
  }, [users]);

  // Фильтрация
  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        [user.name, user.email, user._id]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      let matchesRole = true;

      switch (roleFilter) {
        case "admin":
          matchesRole = user.role === "admin";
          break;

        case "moderator":
          matchesRole = user.role === "moderator";
          break;

        case "support":
          matchesRole = user.isSupport === true;
          break;

        case "user":
          matchesRole =
            user.role !== "admin" &&
            user.role !== "moderator" &&
            !user.isSupport;
          break;

        case "blocked":
          matchesRole = user.isBlocked === true;
          break;

        default:
          matchesRole = true;
      }

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Пагинация
  const totalPages = Math.ceil(
    filteredUsers.length / USERS_PER_PAGE
  );

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const paginatedUsers = filteredUsers.slice(
    (safeCurrentPage - 1) * USERS_PER_PAGE,
    safeCurrentPage * USERS_PER_PAGE
  );

  const startItem =
    filteredUsers.length === 0
      ? 0
      : (safeCurrentPage - 1) * USERS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * USERS_PER_PAGE,
    filteredUsers.length
  );

  const changePage = (page) => {
    setCurrentPage(
      Math.max(1, Math.min(page, Math.max(totalPages, 1)))
    );
  };

  // Синхронизация пользователя в списке и открытой карточке
  const updateUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((user) =>
        user._id === updatedUser._id ? updatedUser : user
      )
    );

    setSelectedUser((prev) =>
      prev?._id === updatedUser._id ? updatedUser : prev
    );
  };

  // Открытие уведомления
  const openNotificationModal = (user = null) => {
    setNotificationTarget(user);
    setNotificationMessage("");
    setNotificationLink("");
    setNotificationError("");
    setNotificationSuccess("");
    setNotificationModal(true);
  };

  // Открытие управления баллами
  const openPointsModal = () => {
    setPointsAmount("10");
    setPointsReason("");
    setPointsError("");
    setPointsSuccess("");
    setPointsAction("add");
    setPointsModal(true);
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
        getErrorMessage(
          error,
          "Не удалось отправить уведомление"
        )
      );
    } finally {
      setSendingNotification(false);
    }
  };

  // Начисление или списание баллов
  const handlePointsSave = async () => {
    const amount = Number(pointsAmount);
    const balance = Number(selectedUser?.points || 0);

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > 100000
    ) {
      setPointsError("Введите целое число от 1 до 100000");
      return;
    }

    if (pointsAction === "subtract" && amount > balance) {
      setPointsError("Недостаточно баллов на балансе пользователя");
      return;
    }

    if (!selectedUser || savingPoints) return;

    try {
      setSavingPoints(true);
      setPointsError("");
      setPointsSuccess("");

      const signedAmount =
        pointsAction === "subtract" ? -amount : amount;

      const response = await addUserPoints(selectedUser._id, {
        amount: signedAmount,
        reason: pointsReason.trim(),
      });

      const updatedUser = response.data.user;

      updateUser(updatedUser);

      setPointsSuccess(
        pointsAction === "add"
          ? `Успешно начислено ${amount} баллов`
          : `Успешно списано ${amount} баллов`
      );

      setPointsAmount("");
      setPointsReason("");
    } catch (error) {
      setPointsError(
        getErrorMessage(
          error,
          "Не удалось изменить баланс пользователя"
        )
      );
    } finally {
      setSavingPoints(false);
    }
  };

  // Изменение роли или статуса блокировки
  const handleAction = async (action) => {
    if (!selectedUser || loadingAction) return;

    const user = selectedUser;
    const key = `${user._id}-${action}`;

    try {
      setLoadingAction(key);

      let response;

      switch (action) {
        case "admin":
          response = await toggleAdmin(user._id);
          break;

        case "moderator":
          response = await toggleModerator(user._id);
          break;

        case "support":
          response = await toggleSupport(user._id);
          break;

        case "block":
          response = await toggleUserBlock(user._id);
          break;

        default:
          return;
      }

      updateUser(response.data);
    } catch (error) {
      console.error("USER ACTION ERROR:", error);

      alert(
        getErrorMessage(error, "Не удалось выполнить действие")
      );
    } finally {
      setLoadingAction("");
    }
  };

  // Удаление пользователя
  const handleDelete = async () => {
    if (!selectedUser || loadingAction) return;

    const user = selectedUser;

    const confirmed = window.confirm(
      `Вы действительно хотите удалить пользователя ${user.name}?\n\nЭто действие нельзя отменить.`
    );

    if (!confirmed) return;

    try {
      setLoadingAction(`${user._id}-delete`);

      await deleteUser(user._id);

      setUsers((prev) =>
        prev.filter((item) => item._id !== user._id)
      );

      setSelectedUser(null);

      await reload();
    } catch (error) {
      console.error("DELETE USER ERROR:", error);

      alert(
        getErrorMessage(error, "Не удалось удалить пользователя")
      );
    } finally {
      setLoadingAction("");
    }
  };

  const filterItems = [
    { value: "all", label: "Все", count: users.length },
    {
      value: "admin",
      label: "Администраторы",
      count: stats.admins,
    },
    {
      value: "moderator",
      label: "Модераторы",
      count: stats.moderators,
    },
    {
      value: "support",
      label: "Операторы",
      count: stats.operators,
    },
    {
      value: "user",
      label: "Пользователи",
      count: stats.regularUsers,
    },
    {
      value: "blocked",
      label: "Заблокированные",
      count: stats.blocked,
    },
  ];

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
          value={stats.admins}
          icon={ShieldCheck}
          color="red"
        />

        <StatCard
          title="Модераторы"
          value={stats.moderators}
          icon={Shield}
          color="purple"
        />

        <StatCard
          title="Операторы"
          value={stats.operators}
          icon={Headphones}
          color="emerald"
        />

        <StatCard
          title="Обычные"
          value={stats.regularUsers}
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
        {/* ПОИСК И ФИЛЬТРЫ */}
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
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Имя, email или ID..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-indigo-500 transition"
              />
            </div>

            <button
              type="button"
              onClick={() => openNotificationModal(null)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition shrink-0"
            >
              <Bell size={17} />
              Уведомить всех
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 mr-1">
              Роль:
            </span>

            {filterItems.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => {
                  setRoleFilter(item.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition flex items-center gap-2 ${
                  roleFilter === item.value
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.label}

                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                    roleFilter === item.value
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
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
          <div />
        </div>

        {/* СТРОКИ */}
        <div className="divide-y divide-gray-100">
          {paginatedUsers.map((user) => (
            <UserRow
              key={user._id}
              user={user}
              onClick={() => setSelectedUser(user)}
              getRoleNames={getRoleNames}
            />
          ))}

          {filteredUsers.length === 0 && <EmptyUsers />}
        </div>

        {/* ПАГИНАЦИЯ */}
        <UsersPagination
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          startItem={startItem}
          endItem={endItem}
          totalItems={filteredUsers.length}
          onChange={changePage}
        />

        {/* ПОДВАЛ */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>
            Пользователи: {startItem}–{endItem} из{" "}
            {filteredUsers.length}
          </span>

          <span>Нажмите на пользователя для управления</span>
        </div>
      </div>

      {/* УВЕДОМЛЕНИЯ */}
      {notificationModal && (
        <NotificationModal
          target={notificationTarget}
          message={notificationMessage}
          setMessage={setNotificationMessage}
          link={notificationLink}
          setLink={setNotificationLink}
          sending={sendingNotification}
          error={notificationError}
          success={notificationSuccess}
          onClose={() => setNotificationModal(false)}
          onSend={handleSendNotification}
        />
      )}

      {/* БАЛЛЫ */}
      {pointsModal && selectedUser && (
        <PointsModal
          user={selectedUser}
          amount={pointsAmount}
          setAmount={setPointsAmount}
          reason={pointsReason}
          setReason={setPointsReason}
          action={pointsAction}
          setAction={setPointsAction}
          saving={savingPoints}
          error={pointsError}
          success={pointsSuccess}
          onClose={() => setPointsModal(false)}
          onSave={handlePointsSave}
        />
      )}

      {/* КАРТОЧКА ПОЛЬЗОВАТЕЛЯ */}
{selectedUser && (
  <UserDetailsModal
    user={selectedUser}
    loadingAction={loadingAction}
    sendingNotification={sendingNotification}
    savingPoints={savingPoints}
    onClose={() => setSelectedUser(null)}
    onAction={handleAction}
    onDelete={handleDelete}
    onOpenNotification={() =>
      openNotificationModal(selectedUser)
    }
    onOpenPoints={openPointsModal}
  />
)}
    </div>
  );
}