import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Users,
  MessageCircle,
  Headset,
  FolderTree,
  Settings,
  Globe,
  Wrench,
  Sparkles,
  Clock3,
  CheckCircle2,
  XCircle,
  Layers3,
  ArrowUpRight,
  ShieldCheck,
  Flag,
} from "lucide-react";

import { getAdminUsers, getAdminListings } from "../../api/adminApi";

import ListingsTable from "../../components/admin/ListingsTable";
import UsersTable from "../../components/admin/UsersTable";
import AdminSupportRatings from "../../components/admin/AdminSupportRatings";

import MainLayout from "../../layouts/MainLayout";

import AdminSettings from "./AdminSettings";
import AdminChats from "./AdminChats";
import AdminSiteSettings from "./AdminSiteSettings";
import AdminCategories from "./AdminCategories";
import AdminTechnicalSettings from "./AdminTechnicalSettings";

import { Helmet } from "react-helmet-async";
import { useAuthStore } from "../../store/authStore";
import AdminReports from "./AdminReports";

const navigation = [
  {
    id: "listings",
    label: "Объявления",
    icon: Package,
    description: "Модерация и публикации",
  },
  {
    id: "users",
    label: "Пользователи",
    icon: Users,
    description: "Управление аккаунтами",
  },
  {
    id: "chats",
    label: "Чаты",
    icon: MessageCircle,
    description: "Переписки пользователей",
  },
  {
    id: "support",
    label: "Поддержка",
    icon: Headset,
    description: "Обращения и оценки",
  },
  {
    id: "categories",
    label: "Категории",
    icon: FolderTree,
    description: "Структура каталога",
  },
  {
    id: "reports",
    label: "Жалобы",
    icon: Flag,
    description: "Обращения пользователей",
  },
  // {
  //   id: "settings",
  //   label: "Настройки",
  //   icon: Settings,
  //   description: "Параметры приложения",
  // },
  {
    id: "siteSettings",
    label: "Настройки сайта",
    icon: Globe,
    description: "Внешний вид и информация",
  },
  {
    id: "technicalSettings",
    label: "Технические",
    icon: Wrench,
    description: "Системные параметры",
  },
];

const statusOptions = [
  {
    id: "pending",
    label: "На модерации",
    icon: Clock3,
    activeClass: "border-amber-200 bg-amber-50 text-amber-800",
    iconClass: "bg-amber-100 text-amber-700",
    countClass: "bg-amber-100 text-amber-800",
  },
  {
    id: "approved",
    label: "Одобренные",
    icon: CheckCircle2,
    activeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    iconClass: "bg-emerald-100 text-emerald-700",
    countClass: "bg-emerald-100 text-emerald-800",
  },
  {
    id: "rejected",
    label: "Отклонённые",
    icon: XCircle,
    activeClass: "border-rose-200 bg-rose-50 text-rose-800",
    iconClass: "bg-rose-100 text-rose-700",
    countClass: "bg-rose-100 text-rose-800",
  },
  {
    id: "all",
    label: "Все объявления",
    icon: Layers3,
    activeClass: "border-blue-200 bg-blue-50 text-blue-800",
    iconClass: "bg-blue-100 text-blue-700",
    countClass: "bg-blue-100 text-blue-800",
  },
];

export default function AdminDashboard() {
  const user = useAuthStore((state) => state.user);

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";

  const [tab, setTab] = useState("listings");
  const [statusTab, setStatusTab] = useState("pending");

  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);

  const visibleNavigation = isAdmin
    ? navigation
    : navigation.filter((item) => item.id === "listings");

  const visibleStatusOptions = isAdmin
    ? statusOptions
    : statusOptions.filter((item) => item.id === "pending");

  useEffect(() => {
    setTab("listings");
    setStatusTab("pending");
  }, [user?.role]);

  useEffect(() => {
    loadData();
  }, [user?.role]);

  const loadData = async () => {
    try {
      const listingsRes = await getAdminListings();

      setListings(
        Array.isArray(listingsRes.data) ? listingsRes.data : []
      );

      // Пользователей загружает только администратор
      if (isAdmin) {
        const usersRes = await getAdminUsers();

        setUsers(
          Array.isArray(usersRes.data) ? usersRes.data : []
        );
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error(
        "Ошибка загрузки данных админ-панели:",
        error
      );
    }
  };

  const filteredListings = listings.filter((listing) => {
    if (isModerator) {
      return listing.status === "pending";
    }

    if (statusTab === "all") return true;

    return listing.status === statusTab;
  });

  const countByStatus = (status) =>
    listings.filter((listing) => listing.status === status).length;

  const stats = isAdmin
    ? [
        {
          label: "Всего объявлений",
          value: listings.length,
          icon: Package,
          iconClass: "bg-blue-100 text-blue-700",
        },
        {
          label: "На модерации",
          value: countByStatus("pending"),
          icon: Clock3,
          iconClass: "bg-amber-100 text-amber-700",
        },
        {
          label: "Опубликовано",
          value: countByStatus("approved"),
          icon: CheckCircle2,
          iconClass: "bg-emerald-100 text-emerald-700",
        },
        {
          label: "Пользователи",
          value: users.length,
          icon: Users,
          iconClass: "bg-violet-100 text-violet-700",
        },
      ]
    : [
        {
          label: "Ожидают проверки",
          value: countByStatus("pending"),
          icon: Clock3,
          iconClass: "bg-amber-100 text-amber-700",
        },
      ];

  const currentPage =
    visibleNavigation.find((item) => item.id === tab) ||
    visibleNavigation[0];

  return (
    <MainLayout>
      <Helmet>
  <title>
    {isModerator
      ? "Модерация объявлений | ZEO"
      : "Администрирование | ZEO"}
  </title>
  <meta
    name="description"
    content={
      isModerator
        ? "Проверка и модерация объявлений ZEO."
        : "Управление объявлениями, пользователями, категориями и настройками ZEO."
    }
  />
</Helmet>

      <div className="mx-auto w-full max-w-400 min-w-0 px-3 pb-10 pt-4 sm:px-5 sm:pt-6 lg:px-8">
        {/* Шапка панели */}
        <section className="relative mb-6 overflow-hidden rounded-[28px] bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800 px-5 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-8 sm:py-8 lg:px-10">
          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full bg-blue-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                <ShieldCheck size={15} />
                {isModerator ? "Рабочее место модератора" : "Панель управления ZEO"}
              </div>

              <h1 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                {isModerator ? "Модерация объявлений" : "Администрирование"}
                <Sparkles
                  size={25}
                  className="shrink-0 text-cyan-300"
                />
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
                {isModerator
  ? "Проверяйте объявления пользователей и принимайте решения о публикации."
  : "Управляйте объявлениями, пользователями и настройками маркетплейса из одного места."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
  <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
      <LayoutDashboard size={23} />
    </div>

    <div>
      <p className="text-sm font-bold">
  {isModerator ? "ZEO Moderator" : "ZEO Admin"}
</p>

<p className="mt-0.5 text-xs text-blue-100">
  {isModerator ? "Рабочее место модератора" : "Центр управления"}
</p>
    </div>
  </div>

  <Link
    to="/profile"
    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-bold text-blue-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white/70"
  >
    <Users size={18} />
    <span>Мой профиль</span>
    <ArrowUpRight size={16} />
  </Link>
</div>
</div>
        </section>

        {/* Сводная статистика */}
        <section
  className={`mb-8 grid gap-3 sm:gap-4 ${
    isModerator
      ? "grid-cols-1"
      : "grid-cols-2 xl:grid-cols-4"
  }`}
>
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                  >
                    <Icon size={20} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-slate-300 transition group-hover:text-blue-600"
                  />
                </div>

                <p className="mt-4 wrap-break-word text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {stat.value.toLocaleString("ru-RU")}
                </p>

                <p className="mt-1 text-xs font-medium leading-5 text-slate-500 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </section>

        {/* Основная навигация */}
        <section className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800">
              Разделы панели
            </h2>
            <span className="text-xs text-slate-400">
              {visibleNavigation.length} разделов
            </span>
          </div>

          <nav
            aria-label="Разделы админ-панели"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
          >
            {visibleNavigation.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-pressed={active}
                  className={`group flex min-h-19 min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition duration-200 active:scale-[0.98] sm:p-3.5 ${
                    active
                      ? "border-blue-700 bg-linear-to-r from-blue-700 to-blue-600 text-white shadow-md shadow-blue-700/15"
                      : "border-transparent bg-slate-50 text-slate-700 hover:border-blue-100 hover:bg-blue-50"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-white text-slate-500 shadow-sm group-hover:text-blue-700"
                    }`}
                  >
                    <Icon size={20} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block wrap-break-word text-xs font-bold leading-5 sm:text-sm">
                      {item.label}
                    </span>
                    <span
                      className={`mt-0.5 hidden text-[10px] leading-4 sm:block ${
                        active ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </section>

        {/* Контент выбранного раздела */}
        <section className="min-w-0">
          {/* Заголовок текущего раздела */}
          <div className="mb-5 flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <currentPage.icon size={22} />
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {currentPage.label}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {currentPage.description}
              </p>
            </div>
          </div>

          {/* Объявления */}
          {tab === "listings" && (
            <div className="min-w-0">
              <div className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
                <div className="mb-3 px-1">
                  <h3 className="text-sm font-bold text-slate-800">
  {isModerator ? "Очередь модерации" : "Фильтр по статусу"}
</h3>

<p className="mt-1 text-xs text-slate-500">
  {isModerator
    ? "Здесь отображаются объявления, ожидающие проверки."
    : "Выберите объявления для просмотра и модерации."}
</p>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {visibleStatusOptions.map((option) => {
                    const Icon = option.icon;
                    const active = statusTab === option.id;

                    const count =
                      option.id === "all"
                        ? listings.length
                        : countByStatus(option.id);

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setStatusTab(option.id)}
                        aria-pressed={active}
                        className={`flex min-h-12 min-w-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.98] ${
                          active
                            ? option.activeClass
                            : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200 hover:bg-white"
                        }`}
                      >
                        <Icon size={18} className="shrink-0" />

                        <span className="min-w-0 flex-1 text-xs font-semibold leading-4 sm:text-sm">
                          {option.label}
                        </span>

                        <span
                          className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg px-1.5 text-xs font-bold ${
                            active
                              ? option.countClass
                              : "bg-white text-slate-500"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-5">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Список объявлений
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Найдено: {filteredListings.length}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    {statusOptions.find(
                      (option) => option.id === statusTab
                    )?.label}
                  </span>
                </div>

                <div className="min-w-0 p-2 sm:p-4">
                  <ListingsTable
                    listings={filteredListings}
                    reload={loadData}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Пользователи */}
          {tab === "users" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <UsersTable
                users={users}
                setUsers={setUsers}
                reload={loadData}
              />
            </div>
          )}

          {/* Чаты */}
          {tab === "chats" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminChats />
            </div>
          )}

          {/* Поддержка */}
          {tab === "support" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminSupportRatings />
            </div>
          )}

          {/* Категории */}
          {tab === "categories" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminCategories />
            </div>
          )}

          {/* Жалобы */}
{tab === "reports" && (
  <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
    <AdminReports />
  </div>
)}

          {/* Настройки */}
          {/* {tab === "settings" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminSettings />
            </div>
          )} */}

          {/* Настройки сайта */}
          {tab === "siteSettings" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminSiteSettings />
            </div>
          )}

          {/* Технические настройки */}
          {tab === "technicalSettings" && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
              <AdminTechnicalSettings />
            </div>
          )}
        </section>

        {/* Нижняя подпись */}
        <footer className="mt-8 flex flex-wrap items-center justify-center gap-2 border-t border-slate-200/80 py-5 text-center text-xs text-slate-400">
          <ShieldCheck size={15} />
          <span>{isModerator ? "ZEO Moderator" : "ZEO Admin"}</span>
<span>·</span>
<span>
  {isModerator
    ? "Модерация объявлений"
    : "Панель управления маркетплейсом"}
</span>
        </footer>
      </div>
    </MainLayout>
  );
}
