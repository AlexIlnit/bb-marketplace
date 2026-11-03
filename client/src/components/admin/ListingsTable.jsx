import { useState } from "react";

import {
  approveListing,
  rejectListing,
  deleteListing,
} from "../../api/adminApi";

import { useAuthStore } from "../../store/authStore";

import AdminImageSlider from "./AdminImageSlider";

import {
  Check,
  X,
  Trash2,
  Search,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  MapPin,
  User,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";

export default function ListingsTable({ listings = [], reload }) {
  const user = useAuthStore((state) => state.user);

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";

  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Поиск объявлений
  const filteredListings = listings.filter((listing) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const title = String(listing.title || "").toLowerCase();
    const userName = String(listing.user?.name || "").toLowerCase();
    const price = String(listing.price ?? "").toLowerCase();
    const city = String(listing.city || "").toLowerCase();

    return (
      title.includes(query) ||
      userName.includes(query) ||
      price.includes(query) ||
      city.includes(query)
    );
  });

  // Статус объявления
  const getStatusInfo = (status) => {
    switch (status) {
      case "approved":
        return {
          label: "Опубликовано",
          icon: CheckCircle2,
          className: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };

      case "rejected":
        return {
          label: "Отклонено",
          icon: XCircle,
          className: "bg-rose-50 text-rose-700 border-rose-200",
        };

      default:
        return {
          label: "На модерации",
          icon: Clock3,
          className: "bg-amber-50 text-amber-700 border-amber-200",
        };
    }
  };

  // Общая обработка действий
  const handleAction = async (listing, action) => {
  if (busyId) return;

  if (action === "delete" && !isAdmin) {
    alert("Удаление объявлений доступно только администратору.");
    return;
  }

  // Повторное одобрение отклонённого объявления доступно только админу
  if (
    action === "approve" &&
    listing.status === "rejected" &&
    !isAdmin
  ) {
    alert("Повторно одобрить отклонённое объявление может только администратор.");
    return;
  }

  const messages = {
    approve:
      listing.status === "rejected"
        ? "Повторно одобрить отклонённое объявление и опубликовать его?"
        : "Одобрить и опубликовать объявление?",
    reject: "Отклонить объявление?",
    delete: "Удалить объявление без возможности восстановления?",
  };

  if (!window.confirm(messages[action])) return;

  try {
    setBusyId(listing._id);

    if (action === "approve") {
      await approveListing(listing._id);
    }

    if (action === "reject") {
      await rejectListing(listing._id);
    }

    if (action === "delete") {
      await deleteListing(listing._id);
    }

    await reload?.();
  } catch (error) {
    console.error("LISTING ACTION ERROR:", error);

    alert(
      error?.response?.data?.message ||
        "Не удалось выполнить действие. Попробуйте ещё раз."
    );
  } finally {
    setBusyId(null);
  }
};

  return (
    <div className="min-w-0">
      {/* Поиск */}
      <div className="mb-5">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="listing-search"
            name="listing-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, имени, городу или цене..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Очистить поиск"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {search.trim()
              ? `Найдено: ${filteredListings.length}`
              : `Всего объявлений: ${listings.length}`}
          </span>

          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} />
            {isModerator ? "Режим модератора" : "Режим администратора"}
          </span>
        </div>
      </div>

      {/* Нет объявлений */}
      {listings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 size={27} />
          </div>

          <h3 className="mt-4 font-bold text-slate-800">
            Очередь объявлений пуста
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {isModerator
              ? "Все объявления проверены. Новых заявок пока нет."
              : "Объявления для отображения отсутствуют."}
          </p>
        </div>
      )}

      {/* Ничего не найдено */}
      {listings.length > 0 && filteredListings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <Search size={28} className="mx-auto text-slate-300" />

          <p className="mt-3 font-semibold text-slate-700">
            Ничего не найдено
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Попробуйте изменить поисковый запрос.
          </p>
        </div>
      )}

      {/* Карточки объявлений */}
      {filteredListings.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredListings.map((listing) => {
            const status = getStatusInfo(listing.status);
            const StatusIcon = status.icon;

            const isBusy = busyId === listing._id;
            const isPending = listing.status === "pending";

            return (
              <article
                key={listing._id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                {/* Изображение */}
                <div className="relative h-44 bg-slate-100">
                  <AdminImageSlider images={listing.images || []} />

                  <div className="absolute right-3 top-3 z-10">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-sm backdrop-blur-sm ${status.className}`}
                    >
                      <StatusIcon size={13} />
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Информация */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-900">
                      {listing.title || "Без названия"}
                    </h3>

                    <p className="mt-2 text-xl font-extrabold tracking-tight text-blue-700">
                      {listing.price ?? "—"}{" "}
                      <span className="text-sm font-semibold">BYN</span>
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <p className="flex items-center gap-2">
                      <MapPin size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {listing.city || "Город не указан"}
                      </span>
                    </p>

                    <p className="flex items-center gap-2">
                      <User size={14} className="shrink-0 text-slate-400" />
                      <span className="truncate">
                        {listing.user?.name || "Неизвестный пользователь"}
                      </span>
                    </p>

                    <p className="flex items-center gap-2">
                      <ImageIcon size={14} className="shrink-0 text-slate-400" />
                      {listing.images?.length || 0} фото
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={14} className="shrink-0 text-slate-400" />
                      {listing.createdAt
                        ? new Date(listing.createdAt).toLocaleDateString("ru-RU")
                        : "Дата не указана"}
                    </p>
                  </div>

                  {listing.description && (
                    <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-500">
                      {listing.description}
                    </p>
                  )}

                  {/* Действия */}

<div className="mt-auto pt-4">
  {/*
    Администратор:
    - может одобрять pending и rejected;
    - может отклонять pending и approved;
    - может удалять любые объявления.

    Модератор:
    - может одобрять и отклонять только pending.
  */}
  <div
    className={`grid gap-2 ${
      isAdmin ? "grid-cols-3" : "grid-cols-2"
    }`}
  >
    {/* Одобрение */}
    {(isPending || (isAdmin && listing.status === "rejected")) && (
      <button
        type="button"
        disabled={Boolean(busyId)}
        onClick={() => handleAction(listing, "approve")}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
      >
        {isBusy ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Check size={16} />
        )}
        <span>Одобрить</span>
      </button>
    )}

    {/* Отклонение */}
    {(isPending || (isAdmin && listing.status === "approved")) && (
      <button
        type="button"
        disabled={Boolean(busyId)}
        onClick={() => handleAction(listing, "reject")}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-2 py-2 text-xs font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
      >
        {isBusy ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <X size={16} />
        )}
        <span>Отклонить</span>
      </button>
    )}

    {/* Удаление — только администратору */}
    {isAdmin && (
      <button
        type="button"
        disabled={Boolean(busyId)}
        onClick={() => handleAction(listing, "delete")}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-2 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
      >
        {isBusy ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Trash2 size={15} />
        )}
        <span>Удалить</span>
      </button>
    )}

    {/* Для модератора показываем только статус обработанного объявления */}
    {!isAdmin && !isPending && (
      <span className="col-span-2 flex min-h-10 items-center text-xs text-slate-400">
        {listing.status === "approved"
          ? "Объявление опубликовано"
          : "Объявление отклонено"}
      </span>
    )}
  </div>
</div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}