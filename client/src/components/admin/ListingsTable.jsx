
import { useEffect, useState } from "react";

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
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Hash,
  Layers,
} from "lucide-react";

import { categoryCharacteristics } from "../../data/categoryCharacteristics";

export default function ListingsTable({ listings = [], reload }) {
  const user = useAuthStore((state) => state.user);

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";

  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 25;

  useEffect(() => {
    if (!selectedListing) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busyId) {
        setSelectedListing(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedListing, busyId]);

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

  const totalPages = Math.ceil(filteredListings.length / ITEMS_PER_PAGE);

const paginatedListings = filteredListings.slice(
  (currentPage - 1) * ITEMS_PER_PAGE,
  currentPage * ITEMS_PER_PAGE
);

const startItem =
  filteredListings.length === 0
    ? 0
    : (currentPage - 1) * ITEMS_PER_PAGE + 1;

const endItem = Math.min(
  currentPage * ITEMS_PER_PAGE,
  filteredListings.length
);

const changePage = (page) => {
  setCurrentPage(Math.max(1, Math.min(page, totalPages)));
};

  const getStatusInfo = (status) => {
    switch (status) {
      case "approved":
        return {
          label: "Опубликовано",
          icon: CheckCircle2,
          className: "bg-emerald-50 text-emerald-700 border-emerald-200",
          dot: "bg-emerald-500",
        };

      case "rejected":
        return {
          label: "Отклонено",
          icon: XCircle,
          className: "bg-rose-50 text-rose-700 border-rose-200",
          dot: "bg-rose-500",
        };

      default:
        return {
          label: "На модерации",
          icon: Clock3,
          className: "bg-amber-50 text-amber-700 border-amber-200",
          dot: "bg-amber-500",
        };
    }
  };

  const formatDate = (date) => {
    if (!date) return "Не указана";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Не указана";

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

    return typeof category === "object"
      ? category.name || category.title || "Не указана"
      : category;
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
    ) return "auto";

    if (name.includes("квартир")) return "apartment";
    if (name.includes("дом") || name.includes("коттедж")) return "house";
    if (name.includes("телефон") || name.includes("смартфон")) return "phone";

    return null;
  };

  const getCharacteristics = (characteristics, category) => {
    if (
      !characteristics ||
      typeof characteristics !== "object" ||
      Array.isArray(characteristics)
    ) return [];

    const type = getCharacteristicType(category);
    const config = type ? categoryCharacteristics[type] : null;

    const result = [];
    const usedKeys = new Set();

    config?.fields?.forEach((field) => {
      const value = characteristics[field.name];

      if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
      ) return;

      result.push({
        key: field.name,
        label: field.label,
        value: String(value),
      });

      usedKeys.add(field.name);
    });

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
          ? "Повторно одобрить отклонённое объявление?"
          : "Одобрить и опубликовать объявление?",
      reject: "Отклонить объявление?",
      delete: "Удалить объявление без возможности восстановления?",
    };

    if (!window.confirm(messages[action])) return;

    try {
      setBusyId(listing._id);

      if (action === "approve") await approveListing(listing._id);
      if (action === "reject") await rejectListing(listing._id);
      if (action === "delete") await deleteListing(listing._id);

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

  const formatChangeValue = (value, field) => {
  if (value === null || value === undefined || value === "") {
    return "Не указано";
  }

  if (typeof value === "boolean") {
    return value ? "Да" : "Нет";
  }

  if (field === "images" && Array.isArray(value)) {
    return `${value.length} фотографий`;
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
};

  const renderActionButtons = (listing, compact = false) => {
    const isPending = listing.status === "pending";
    const isBusy = busyId === listing._id;


 


    return (
      <div className={`grid gap-2 ${compact ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-3"}`}>
        {(isPending || (isAdmin && listing.status === "rejected")) && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "approve")}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
          >
            {isBusy ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />}
            Одобрить
          </button>
        )}

        {(isPending || (isAdmin && listing.status === "approved")) && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "reject")}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-100 active:scale-[0.98] disabled:opacity-50"
          >
            {isBusy ? <LoaderCircle size={17} className="animate-spin" /> : <X size={17} />}
            Отклонить
          </button>
        )}

        {isAdmin && (
          <button
            type="button"
            disabled={Boolean(busyId)}
            onClick={() => handleAction(listing, "delete")}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-100 active:scale-[0.98] disabled:opacity-50"
          >
            {isBusy ? <LoaderCircle size={17} className="animate-spin" /> : <Trash2 size={17} />}
            Удалить
          </button>
        )}
      </div>
    );
  };

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-white p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
          {value || "Не указано"}
        </p>
      </div>
    </div>
  );

  const SectionTitle = ({ icon: Icon, children, count }) => (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon size={16} />
        </span>
        {children}
      </h3>
      {count !== undefined && (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
          {count}
        </span>
      )}
    </div>
  );

  const selectedStatus = selectedListing
    ? getStatusInfo(selectedListing.status)
    : null;

  const SelectedStatusIcon = selectedStatus?.icon;

  const characteristics = selectedListing
    ? getCharacteristics(
        selectedListing.characteristics,
        selectedListing.category
      )
    : [];

  return (
    <div className="min-w-0">
      {/* Поиск */}
      <div className="mb-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="listing-search"
            name="listing-search"
            value={search}
            onChange={(e) => {setSearch(e.target.value); setCurrentPage(1);}}
            placeholder="Поиск по объявлению, продавцу, городу..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Очистить поиск"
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

      {/* Пустые состояния */}
      {listings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500" />
          <h3 className="mt-3 font-bold text-slate-800">Очередь объявлений пуста</h3>
          <p className="mt-1 text-sm text-slate-500">
            {isModerator
              ? "Все объявления проверены. Новых заявок пока нет."
              : "Объявления для отображения отсутствуют."}
          </p>
        </div>
      )}

      {listings.length > 0 && filteredListings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <Search size={28} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">Ничего не найдено</p>
          <p className="mt-1 text-sm text-slate-500">Попробуйте изменить поисковый запрос.</p>
        </div>
      )}

      {/* Список */}
      {filteredListings.length > 0 && (
        <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="hidden grid-cols-[minmax(0,1fr)_7.25rem_4.5rem_1rem] items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
            <span className="pl-17">Объявление</span>
            <span>Статус</span>
            <span className="text-right">Дата</span>
            <span />
          </div>

          <div className="divide-y divide-slate-100">
            {paginatedListings.map((listing) => {
              const status = getStatusInfo(listing.status);
              const StatusIcon = status.icon;

              return (
                <button
                  key={listing._id}
                  type="button"
                  onClick={() => setSelectedListing(listing)}
                  className="group grid w-full min-w-0 grid-cols-[minmax(0,1fr)_6.5rem_1rem] items-center gap-2 px-3 py-2.5 text-left transition hover:bg-blue-50/50 focus:bg-blue-50 focus:outline-none sm:grid-cols-[minmax(0,1fr)_7.25rem_4.5rem_1rem] sm:gap-3 sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-14 sm:w-14">
                      {listing.images?.[0] ? (
                        <img
                          src={listing.images[0]}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <ImageIcon size={19} />
                        </div>
                      )}

                      {listing.images?.length > 1 && (
                        <span className="absolute bottom-0 right-0 rounded-tl-md bg-black/65 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                          +{listing.images.length - 1}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-800 group-hover:text-blue-700 sm:text-sm">
                        {listing.title || "Без названия"}
                      </p>

                      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-slate-500 sm:text-[11px]">
                        <span className="font-bold text-blue-700">
                          {listing.price ?? "—"} BYN
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={10} />
                          <span className="max-w-28 truncate">{listing.city || "Не указан"}</span>
                        </span>
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <User size={10} />
                          <span className="max-w-32 truncate">{listing.user?.name || "Неизвестен"}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className={`inline-flex w-full min-w-0 items-center justify-center gap-1 rounded-full border px-1.5 py-1 text-[9px] font-bold sm:justify-start sm:px-2 sm:text-[10px] ${status.className}`}>
                    <StatusIcon size={11} />
                    <span className="truncate">{status.label}</span>
                  </span>

                  <span className="hidden text-right text-[11px] text-slate-400 sm:inline">
                    {listing.createdAt
                      ? new Date(listing.createdAt).toLocaleDateString("ru-RU")
                      : "—"}
                  </span>

                  <Eye size={15} className="text-slate-300 transition group-hover:text-blue-600" />
                </button>
              );
            })}
          </div>
        </div>
        
      )}
      {/* Пагинация */}
{filteredListings.length > 0 && (
  <div className="mx-auto mt-4 flex max-w-4xl flex-col gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">

    <p className="text-center text-xs text-slate-500 sm:text-left">
      Показано <span className="font-bold text-slate-800">{startItem}–{endItem}</span>
      {" "}из{" "}
      <span className="font-bold text-slate-800">
        {filteredListings.length}
      </span>
      {" "}объявлений
    </p>

    {totalPages > 1 && (
      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => changePage(currentPage - 1)}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Назад
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((page) => {
            return (
              page === 1 ||
              page === totalPages ||
              Math.abs(page - currentPage) <= 1
            );
          })
          .map((page, index, pages) => (
            <div key={page} className="flex items-center gap-1.5">
              {index > 0 && pages[index - 1] !== page - 1 && (
                <span className="px-1 text-xs text-slate-400">
                  ...
                </span>
              )}

              <button
                type="button"
                onClick={() => changePage(page)}
                className={`h-9 min-w-9 rounded-lg px-2 text-xs font-bold transition ${
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {page}
              </button>
            </div>
          ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => changePage(currentPage + 1)}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Далее
        </button>
      </div>
    )}
  </div>
)}

      {/* Модальное окно */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/65 p-0 backdrop-blur-sm sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busyId) {
              setSelectedListing(null);
            }
          }}
        >
          <div className="relative flex h-full max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden bg-white shadow-2xl sm:rounded-2xl">

            {/* Шапка */}
            <div className="z-20 flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm sm:flex">
                  <Layers size={19} />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold text-slate-900 sm:text-base">
                    Объявление
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-400 sm:text-xs">
                    <Hash size={11} />
                    <span className="truncate">{selectedListing._id}</span>
                  </div>
                </div>

                <span className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold sm:inline-flex ${selectedStatus.className}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${selectedStatus.dot}`} />
                  {selectedStatus.label}
                </span>
              </div>

              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setSelectedListing(null)}
                aria-label="Закрыть"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Контент */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/60">

              {/* Фотографии */}
              <div className="relative h-56 bg-slate-200 sm:h-85">
                <AdminImageSlider images={selectedListing.images || []} />

                <div className="absolute left-3 top-3 z-10 sm:hidden">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm ${selectedStatus.className}`}>
                    <SelectedStatusIcon size={13} />
                    {selectedStatus.label}
                  </span>
                </div>

                <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-lg bg-slate-950/70 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm">
                  <ImageIcon size={14} />
                  {selectedListing.images?.length || 0} фотографий
                </div>
              </div>

              <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6">

                {/* Название и цена */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Название объявления
                      </span>

                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-slate-900 sm:text-2xl">
                        {selectedListing.title || "Без названия"}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">
                          <Tag size={13} />
                          {getCategoryName(selectedListing.category)}
                        </span>

                        {selectedListing.city && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                            <MapPin size={13} />
                            {selectedListing.city}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 rounded-xl bg-blue-50 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-500">
                        Цена
                      </p>
                      <p className="mt-1 text-2xl font-extrabold tracking-tight text-blue-700">
                        {selectedListing.price ?? "—"}
                        <span className="ml-1 text-sm font-bold">BYN</span>
                      </p>
                    </div>
                  </div>
                </section>

               
                {/* Изменения перед повторной модерацией */}
                {selectedListing.moderationChanges?.changes?.length > 0 && (
                  <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900">
                        <Clock3 size={18} />
                        Что изменил продавец
                      </h3>

                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                        {selectedListing.moderationChanges.changes.length} изменений
                      </span>
                    </div>

                    {selectedListing.moderationChanges.changedAt && (
                      <p className="mb-3 text-xs text-amber-700">
                        Изменено: {formatDate(selectedListing.moderationChanges.changedAt)}
                      </p>
                    )}

                    <div className="space-y-3">
                      {selectedListing.moderationChanges.changes.map((change, index) => (
                        <div
                          key={`${change.field}-${index}`}
                          className="rounded-xl border border-amber-100 bg-white p-3"
                        >
                          <p className="mb-2 text-xs font-bold text-slate-800">
                            {change.label || change.field}
                          </p>

                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                            <div className="min-w-0 rounded-lg bg-rose-50 p-3">
                              <p className="mb-1 text-[10px] font-bold uppercase text-rose-500">
                                Было
                              </p>
                              <p className="whitespace-pre-wrap wrap-break-word text-sm text-slate-700">
                                {formatChangeValue(change.from, change.field)}
                              </p>
                            </div>

                            <ChevronRight
                              size={18}
                              className="hidden text-slate-400 sm:block"
                            />

                            <div className="min-w-0 rounded-lg bg-emerald-50 p-3">
                              <p className="mb-1 text-[10px] font-bold uppercase text-emerald-600">
                                Стало
                              </p>
                              <p className="whitespace-pre-wrap wrap-break-word text-sm font-semibold text-slate-800">
                                {formatChangeValue(change.to, change.field)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
 

                {/* Основная информация */}
                <section>
                  <SectionTitle icon={Info}>Основная информация</SectionTitle>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <DetailItem
                      icon={Tag}
                      label="Категория"
                      value={getCategoryName(selectedListing.category)}
                    />

                    <DetailItem
                      icon={MapPin}
                      label="Город"
                      value={selectedListing.city}
                    />

                    <DetailItem
                      icon={CalendarDays}
                      label="Дата создания"
                      value={formatDate(selectedListing.createdAt)}
                    />

                    <DetailItem
                      icon={ImageIcon}
                      label="Количество фотографий"
                      value={`${selectedListing.images?.length || 0} шт.`}
                    />

                    {selectedListing.condition && (
                      <DetailItem
                        icon={CheckCircle2}
                        label="Состояние"
                        value={selectedListing.condition}
                      />
                    )}

                    {selectedListing.sellerType && (
                      <DetailItem
                        icon={User}
                        label="Тип продавца"
                        value={selectedListing.sellerType}
                      />
                    )}
                  </div>
                </section>

                {/* Описание */}
                <section>
                  <SectionTitle icon={FileText}>Описание</SectionTitle>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-600">
                      {selectedListing.description || "Описание отсутствует."}
                    </p>
                  </div>
                </section>

                {/* Характеристики */}
                {characteristics.length > 0 && (
                  <section>
                    <SectionTitle
                      icon={Layers}
                      count={characteristics.length}
                    >
                      Характеристики
                    </SectionTitle>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      {characteristics.map(({ key, label, value }) => (
                        <div
                          key={key}
                          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3 border-b border-slate-100 px-4 py-3 last:border-0"
                        >
                          <span className="wrap-break-word text-xs text-slate-400 sm:text-sm">
                            {label}
                          </span>
                          <span className="wrap-break-word text-right text-xs font-semibold text-slate-800 sm:text-sm">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Продавец */}
                <section>
                  <SectionTitle icon={User}>Информация о продавце</SectionTitle>

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <div className="flex items-center gap-3 border-b border-slate-100 p-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-blue-600 ring-4 ring-blue-50">
                        {selectedListing.user?.avatar ? (
                          <img
                            src={selectedListing.user.avatar}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User size={22} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-medium text-slate-400">
                          Продавец
                        </p>
                        <p className="truncate text-sm font-bold text-slate-900">
                          {selectedListing.user?.name || "Неизвестный пользователь"}
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {selectedListing.user?.email && (
                        <div className="flex items-center gap-3 px-4 py-3">
                          <Mail size={16} className="shrink-0 text-slate-400" />
                          <span className="min-w-0 flex-1 break-all text-sm text-slate-600">
                            {selectedListing.user.email}
                          </span>
                          <button
                            type="button"
                            title="Скопировать email"
                            onClick={() => {
                              navigator.clipboard?.writeText(selectedListing.user.email);
                            }}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Copy size={15} />
                          </button>
                        </div>
                      )}

                      {selectedListing.user?.phone && (
                        <div className="flex items-center gap-3 px-4 py-3">
                          <Phone size={16} className="shrink-0 text-slate-400" />
                          <span className="flex-1 text-sm text-slate-600">
                            {selectedListing.user.phone}
                          </span>
                          <button
                            type="button"
                            title="Скопировать телефон"
                            onClick={() => {
                              navigator.clipboard?.writeText(selectedListing.user.phone);
                            }}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Copy size={15} />
                          </button>
                        </div>
                      )}
                    </div>

                    {selectedListing.showPhone === false && (
                      <div className="border-t border-slate-100 bg-amber-50 px-4 py-2.5 text-xs text-amber-700">
                        Номер телефона скрыт продавцом в объявлении.
                      </div>
                    )}
                  </div>
                </section>

                {/* Дополнительная информация */}
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 px-3 py-3 text-[11px] text-slate-500">
                  <ShieldCheck size={14} />
                  <span>Просмотр объявления в панели управления Zeo Marketplace</span>
                  <span className="ml-auto font-medium">
                    ID: {String(selectedListing._id).slice(-8)}
                  </span>
                </div>
              </div>
            </div>

            {/* Закреплённая панель действий */}
            <div className="z-20 shrink-0 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-5px_20px_rgba(15,23,42,0.04)] sm:px-6 sm:py-4">
              <div className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="hidden min-w-0 sm:block">
                  <p className="text-xs font-bold text-slate-800">
                    Действия с объявлением
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {isAdmin ? "Полный доступ администратора" : "Права модератора"}
                  </p>
                </div>

                <div className="w-full sm:w-auto sm:min-w-105">
                  {renderActionButtons(selectedListing, true)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
