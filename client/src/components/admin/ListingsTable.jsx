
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
  Eye,
  Tag,
  Phone,
  Mail,
  Info,
} from "lucide-react";
import { categoryCharacteristics } from "../../data/categoryCharacteristics";

export default function ListingsTable({ listings = [], reload }) {
  const user = useAuthStore((state) => state.user);

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";

  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);

  const filteredListings = listings.filter((listing) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const searchable = [
      listing.title,
      listing.user?.name,
      listing.user?.email,
      listing.price,
      listing.city,
      listing.category?.name,
      listing.category,
      listing.status,
    ];

    return searchable.some((value) =>
      String(value || "").toLowerCase().includes(query)
    );
  });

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

  const formatDate = (date) => {
    if (!date) return "Дата не указана";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Дата не указана";
    }

    return parsedDate.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCategoryName = (category) => {
    if (!category) return "Не указана";

    if (typeof category === "object") {
      return category.name || category.title || "Не указана";
    }

    return category;
  };

  const getCharacteristicType = (category) => {
  const name =
    typeof category === "object"
      ? category?.name?.toLowerCase() || ""
      : "";

  if (
    name.includes("автомоб") ||
    name.includes("машин") ||
    name.includes("легков")
  ) {
    return "auto";
  }

  if (name.includes("квартир")) {
    return "apartment";
  }

  if (name.includes("дом") || name.includes("коттедж")) {
    return "house";
  }

  if (name.includes("телефон") || name.includes("смартфон")) {
    return "phone";
  }

  return null;
};

const getCharacteristics = (characteristics, category) => {
  if (
    !characteristics ||
    typeof characteristics !== "object" ||
    Array.isArray(characteristics)
  ) {
    return [];
  }

  const type = getCharacteristicType(category);
  const config = type ? categoryCharacteristics[type] : null;

  const result = [];
  const usedKeys = new Set();

  // Сначала поля из конфигурации — с правильными русскими названиями.
  config?.fields?.forEach((field) => {
    const value = characteristics[field.name];

    if (
      value === null ||
      value === undefined ||
      String(value).trim() === ""
    ) {
      return;
    }

    result.push({
      key: field.name,
      label: field.label,
      value: String(value),
    });

    usedKeys.add(field.name);
  });

  // Дополнительные характеристики, которых нет в конфигурации.
  Object.entries(characteristics).forEach(([key, value]) => {
    if (usedKeys.has(key)) return;
    if (key.startsWith("_")) return;
    if (value === null || value === undefined) return;
    if (typeof value === "object") return;
    if (String(value).trim() === "") return;

    result.push({
      key,
      label: key,
      value: String(value),
    });
  });

  return result;
};

  const handleAction = async (listing, action) => {
    if (busyId) return;

    if (action === "delete" && !isAdmin) {
      alert("Удаление объявлений доступно только администратору.");
      return;
    }

    if (
      action === "approve" &&
      listing.status === "rejected" &&
      !isAdmin
    ) {
      alert(
        "Повторно одобрить отклонённое объявление может только администратор."
      );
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
      setSelectedListing(null);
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

  const renderActionButtons = (listing, compact = false) => {
    const isPending = listing.status === "pending";
    const isBusy = busyId === listing._id;

    return (
      <div
        className={`grid gap-2 ${
          compact ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-3"
        }`}
      >
        {(isPending || (isAdmin && listing.status === "rejected")) && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "approve")}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Check size={15} />
            )}
            Одобрить
          </button>
        )}

        {(isPending || (isAdmin && listing.status === "approved")) && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "reject")}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <X size={15} />
            )}
            Отклонить
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "delete")}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBusy ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            Удалить
          </button>
        )}
      </div>
    );
  };

  const selectedStatus = selectedListing
    ? getStatusInfo(selectedListing.status)
    : null;

  const SelectedStatusIcon = selectedStatus?.icon;

  return (
    <div className="min-w-0">
      {/* Поиск и информация */}
      <div className="mb-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="listing-search"
            name="listing-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, продавцу, городу или цене..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Очистить поиск"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
          <span>
            {search.trim()
              ? `Найдено: ${filteredListings.length} из ${listings.length}`
              : `Всего объявлений: ${listings.length}`}
          </span>

          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} />
            {isModerator ? "Режим модератора" : "Режим администратора"}
          </span>
        </div>
      </div>

      {/* Пустой список */}
      {listings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
          <CheckCircle2 size={30} className="mx-auto text-emerald-500" />

          <h3 className="mt-3 font-bold text-slate-800">
            Очередь объявлений пуста
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {isModerator
              ? "Все объявления проверены. Новых заявок пока нет."
              : "Объявления для отображения отсутствуют."}
          </p>
        </div>
      )}

      {/* Поиск без результатов */}
      {listings.length > 0 && filteredListings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <Search size={27} className="mx-auto text-slate-300" />

          <p className="mt-3 font-semibold text-slate-700">
            Ничего не найдено
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Попробуйте изменить поисковый запрос.
          </p>
        </div>
      )}

      {/* Компактные карточки */}
      {filteredListings.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredListings.map((listing) => {
            const status = getStatusInfo(listing.status);
            const StatusIcon = status.icon;

            return (
              <button
                key={listing._id}
                type="button"
                onClick={() => setSelectedListing(listing)}
                className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {/* Фото */}
                <div className="relative h-28 bg-slate-100 sm:h-32">
                  <AdminImageSlider images={listing.images || []} />

                  <span
                    className={`absolute right-2 top-2 z-10 inline-flex max-w-[calc(100%-16px)] items-center gap-1 rounded-full border px-2 py-1 text-[9px] font-bold shadow-sm ${status.className}`}
                  >
                    <StatusIcon size={11} />
                    <span className="truncate">{status.label}</span>
                  </span>

                  <span className="absolute bottom-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-lg bg-black/55 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                    <Eye size={15} />
                  </span>
                </div>

                {/* Краткая информация */}
                <div className="p-3">
                  <h3 className="line-clamp-2 min-h-9 text-xs font-bold leading-4 text-slate-800">
                    {listing.title || "Без названия"}
                  </h3>

                  <p className="mt-2 text-base font-extrabold tracking-tight text-blue-700">
                    {listing.price ?? "—"}
                    <span className="ml-1 text-[10px] font-semibold">
                      BYN
                    </span>
                  </p>

                  <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                    <p className="flex min-w-0 items-center gap-1.5">
                      <MapPin size={12} className="shrink-0" />
                      <span className="truncate">
                        {listing.city || "Город не указан"}
                      </span>
                    </p>

                    <p className="flex min-w-0 items-center gap-1.5">
                      <User size={12} className="shrink-0" />
                      <span className="truncate">
                        {listing.user?.name || "Неизвестный продавец"}
                      </span>
                    </p>

                    <p className="flex items-center gap-1.5">
                      <ImageIcon size={12} className="shrink-0" />
                      {listing.images?.length || 0} фото
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-[10px] text-slate-400">
                      {listing.createdAt
                        ? new Date(listing.createdAt).toLocaleDateString("ru-RU")
                        : "—"}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600">
                      Подробнее
                      <Eye size={12} />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Модальное окно объявления */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busyId) {
              setSelectedListing(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Заголовок */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-slate-900">
                  Информация об объявлении
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  ID: {selectedListing._id}
                </p>
              </div>

              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setSelectedListing(null)}
                aria-label="Закрыть"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Прокручиваемое содержимое */}
            <div className="min-h-0 flex-1 overflow-y-auto">
              {/* Фотографии */}
              <div className="relative h-56 bg-slate-100 sm:h-80">
                <AdminImageSlider images={selectedListing.images || []} />

                <div className="absolute left-3 top-3 z-10">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm ${selectedStatus.className}`}
                  >
                    <SelectedStatusIcon size={14} />
                    {selectedStatus.label}
                  </span>
                </div>

                <span className="absolute bottom-3 right-3 z-10 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-white">
                  <ImageIcon size={13} className="mr-1 inline" />
                  {selectedListing.images?.length || 0} фото
                </span>
              </div>

              <div className="space-y-5 p-4 sm:p-5">
                {/* Название и цена */}
                <section>
                  <h3 className="text-lg font-bold leading-6 text-slate-900 sm:text-xl">
                    {selectedListing.title || "Без названия"}
                  </h3>

                  <p className="mt-2 text-2xl font-extrabold text-blue-700">
                    {selectedListing.price ?? "Цена не указана"}
                    {selectedListing.price !== undefined &&
                      selectedListing.price !== null && (
                        <span className="ml-1 text-sm font-semibold">
                          BYN
                        </span>
                      )}
                  </p>
                </section>

                {/* Основная информация */}
                <section>
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Info size={16} className="text-blue-600" />
                    Основная информация
                  </h4>

                  <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <Tag size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Категория</p>
                        <p className="wrap-break-word text-sm font-medium text-slate-700">
                          {getCategoryName(selectedListing.category)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Город</p>
                        <p className="wrap-break-word text-sm font-medium text-slate-700">
                          {selectedListing.city || "Не указан"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <CalendarDays size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Дата создания</p>
                        <p className="text-sm font-medium text-slate-700">
                          {formatDate(selectedListing.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <ImageIcon size={15} className="mt-0.5 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Фотографии</p>
                        <p className="text-sm font-medium text-slate-700">
                          {selectedListing.images?.length || 0}
                        </p>
                      </div>
                    </div>

                    {selectedListing.condition && (
                      <div className="flex items-start gap-2">
                        <Info size={15} className="mt-0.5 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-400">Состояние</p>
                          <p className="text-sm font-medium text-slate-700">
                            {selectedListing.condition}
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedListing.sellerType && (
                      <div className="flex items-start gap-2">
                        <User size={15} className="mt-0.5 shrink-0 text-slate-400" />
                        <div className="min-w-0">
                          <p className="text-[11px] text-slate-400">Тип продавца</p>
                          <p className="text-sm font-medium text-slate-700">
                            {selectedListing.sellerType}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Описание */}
                <section>
                  <h4 className="mb-2 text-sm font-bold text-slate-800">
                    Описание
                  </h4>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-slate-600">
                      {selectedListing.description || "Описание отсутствует."}
                    </p>
                  </div>
                </section>

                {/* Характеристики */}
{getCharacteristics(
  selectedListing.characteristics,
  selectedListing.category
).length > 0 && (
  <section>
    <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
      <Info size={16} className="text-blue-600" />
      Характеристики объявления
    </h4>

    <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-100 bg-white p-3 sm:grid-cols-2">
      {getCharacteristics(
        selectedListing.characteristics,
        selectedListing.category
      ).map(({ key, label, value }) => (
        <div
          key={key}
          className="flex min-w-0 flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2.5"
        >
          <span className="text-[11px] font-medium text-slate-400">
            {label}
          </span>

          <span className="wrap-break-word text-sm font-semibold text-slate-800">
            {value}
          </span>
        </div>
      ))}
    </div>
  </section>
)}

                {/* Продавец */}
                <section>
                  <h4 className="mb-2 text-sm font-bold text-slate-800">
                    Информация о продавце
                  </h4>

                  <div className="space-y-3 rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600">
                        {selectedListing.user?.avatar ? (
                          <img
                            src={selectedListing.user.avatar}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User size={19} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] text-slate-400">Имя</p>
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {selectedListing.user?.name || "Неизвестный пользователь"}
                        </p>
                      </div>
                    </div>

                    {selectedListing.user?.email && (
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={15} className="shrink-0 text-slate-400" />
                        <span className="break-all">
                          {selectedListing.user.email}
                        </span>
                      </div>
                    )}

                    {selectedListing.user?.phone && (
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Phone size={15} className="shrink-0 text-slate-400" />
                        <span>{selectedListing.user.phone}</span>
                      </div>
                    )}

                    {selectedListing.showPhone === false && (
                      <p className="text-xs text-slate-400">
                        Номер телефона скрыт продавцом.
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </div>

            {/* Действия */}
            <div className="shrink-0 border-t border-slate-100 bg-white p-3 sm:p-4">
              {renderActionButtons(selectedListing, true)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
