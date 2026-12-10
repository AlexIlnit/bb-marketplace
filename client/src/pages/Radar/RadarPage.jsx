
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  Radar,
  Search,
  Clock3,
  TrendingUp,
  Crown,
  Compass,
  MapPin,
  Eye,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  AlertCircle,
  PackageSearch,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";
import { getRadarListings } from "../../api/listingApi";

const MODES = [
  { id: "latest", label: "Свежие", icon: Clock3 },
  { id: "popular", label: "Популярные", icon: TrendingUp },
  { id: "top", label: "В ТОПе", icon: Crown },
  { id: "discover", label: "Находка", icon: Compass },
];

const formatPrice = (price) => {
  if (price === undefined || price === null) return "Цена не указана";

  return new Intl.NumberFormat("ru-BY", {
    style: "currency",
    currency: "BYN",
    maximumFractionDigits: 0,
  }).format(Number(price));
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("ru-BY", {
    day: "numeric",
    month: "short",
  });
};

function ListingCard({ listing }) {
  const image = listing.images?.[0];

  return (
    <Link
      to={`/listing/${encodeURIComponent(listing.slug)}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
        {image ? (
          <img
            src={image}
            alt={listing.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PackageSearch className="h-12 w-12 text-slate-300" />
          </div>
        )}

        {listing.isTop && listing.topUntil &&
          new Date(listing.topUntil) > new Date() && (
            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950 shadow">
              <Crown size={13} />
              ТОП
            </span>
          )}

        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white backdrop-blur">
          <Eye size={12} className="mr-1 inline" />
          {listing.views || 0}
        </span>
      </div>

      <div className="p-4">
        <p className="mb-1 text-xs font-medium text-blue-600">
          {listing.category?.name || "Объявление"}
        </p>

        <h3 className="line-clamp-2 min-h-11 text-sm font-semibold text-slate-800 transition-colors group-hover:text-blue-700">
          {listing.title}
        </h3>

        <p className="mt-3 text-lg font-extrabold text-slate-950">
          {formatPrice(listing.price)}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="flex min-w-0 items-center gap-1 truncate">
            <MapPin size={13} className="shrink-0" />
            {[listing.city, listing.region].filter(Boolean).join(", ") ||
              "Беларусь"}
          </span>

          <span className="shrink-0">
            {formatDate(listing.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}

function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-4/3 animate-pulse bg-slate-200" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default function RadarPage() {
  const [mode, setMode] = useState("latest");
  const [listings, setListings] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  const [city] = useState(
    () => localStorage.getItem("city") || ""
  );

  const [region] = useState(
    () => localStorage.getItem("region") || ""
  );

  // Задержка поиска, чтобы не отправлять запрос на каждую букву
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    const loadListings = async () => {
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      setError("");

      try {
        const { data } = await getRadarListings({
          mode,
          page,
          limit: 12,
          search,
          city,
          region,
        });

        if (cancelled) return;

        const newListings = data.listings || [];

        setListings((previous) =>
          page === 1
            ? newListings
            : [
                ...previous,
                ...newListings.filter(
                  (item) =>
                    !previous.some(
                      (existing) => existing._id === item._id
                    )
                ),
              ]
        );

        setHasMore(Boolean(data.hasMore));
      } catch (err) {
        if (cancelled) return;

        console.error(
          "RADAR LOAD ERROR:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
            "Не удалось загрузить объявления. Попробуйте ещё раз."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    };

    loadListings();

    return () => {
      cancelled = true;
    };
  }, [mode, page, search, city, region, reloadKey]);

  const changeMode = (nextMode) => {
    if (nextMode === mode) {
      if (nextMode === "discover") {
        setReloadKey((value) => value + 1);
      }
      return;
    }

    setListings([]);
    setPage(1);
    setMode(nextMode);
  };

  const activeMode = MODES.find((item) => item.id === mode);

  return (
    <MainLayout>
      <Helmet>
        <title>Радар ZEO — интересные объявления Беларуси</title>

        <meta
          name="description"
          content="Радар ZEO — находите свежие, популярные и интересные объявления со всей Беларуси. Открывайте новые предложения на ZEO."
        />

        <link
          rel="canonical"
          href="https://zeo.by/radar"
        />
      </Helmet>

      <div className="min-h-screen bg-slate-50 pb-12">
        <div className="relative overflow-hidden bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8]">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100 backdrop-blur">
                  <Radar size={17} />
                  ZEO DISCOVERY
                </div>

                <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Радар
                  <span className="text-cyan-300"> ZEO</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">
                  Не пропускай интересные предложения.
                  Исследуй объявления со всей Беларуси
                  и находи то, что действительно стоит внимания.
                </p>

                <div className="mt-7 flex flex-wrap gap-3 text-sm text-blue-100">
                  <span className="flex items-center gap-2">
                    <Sparkles size={16} />
                    Новые возможности
                  </span>

                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    Вся Беларусь
                  </span>
                </div>
              </div>

              <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/5 shadow-2xl backdrop-blur md:flex">
                <div className="flex h-36 w-36 items-center justify-center rounded-full border border-cyan-300/50 bg-blue-400/10">
                  <Radar
                    size={88}
                    strokeWidth={1.2}
                    className="text-cyan-300"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 max-w-2xl">
              <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white p-2 shadow-2xl">
                <Search className="ml-3 shrink-0 text-slate-400" size={22} />

                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(event.target.value)
                  }
                  placeholder="Найти интересное объявление..."
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />

                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
                  >
                    Очистить
                  </button>
                )}
              </div>

              <p className="mt-3 text-sm text-blue-100/80">
                <MapPin size={14} className="mr-1 inline" />
                {city && city !== "Все города"
                  ? city
                  : region && region !== "Все области"
                    ? region
                    : "Вся Беларусь"}
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative -mt-5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MODES.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => changeMode(item.id)}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {mode === "discover"
                  ? "Твоя случайная находка"
                  : mode === "popular"
                    ? "Популярные объявления"
                    : mode === "top"
                      ? "В центре внимания"
                      : "Свежие объявления"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {mode === "discover"
                  ? "Возможно, именно это ты искал"
                  : `Подборка ZEO: ${activeMode?.label.toLowerCase()}`}
              </p>
            </div>

            {mode === "discover" && (
              <button
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Ещё находка
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-sm text-red-700">
                <AlertCircle size={20} className="shrink-0" />
                {error}
              </div>

              <button
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Повторить
              </button>
            </div>
          )}

          {loading && page === 1 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <ListingSkeleton key={index} />
              ))}
            </div>
          ) : listings.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {listings.map((listing) => (
                  <ListingCard
                    key={listing._id}
                    listing={listing}
                  />
                ))}
              </div>

              {hasMore && mode !== "discover" && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setPage((value) => value + 1)}
                    disabled={loadingMore}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-lg transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <RefreshCw size={18} className="animate-spin" />
                    ) : (
                      <ArrowUpRight size={18} />
                    )}
                    {loadingMore ? "Загрузка..." : "Показать ещё"}
                  </button>
                </div>
              )}
            </>
          ) : !error ? (
            <div className="rounded-3xl border border-slate-200 bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                <PackageSearch
                  size={32}
                  className="text-blue-500"
                />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                Пока ничего не найдено
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Попробуй изменить запрос или выбрать другой режим Радара.
                Новые объявления появляются постоянно.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  changeMode("latest");
                }}
                className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Смотреть свежие объявления
              </button>
            </div>
          ) : null}

          <div className="mt-14 overflow-hidden rounded-3xl bg-linear-to-r from-[#101d3b] to-[#1764d8] p-7 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2 text-cyan-300">
                  <Sparkles size={19} />
                  <span className="text-sm font-bold uppercase tracking-wider">
                    Открывай ZEO
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                  Хорошие находки начинаются здесь
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Исследуй предложения, открывай новые категории
                  и находи интересные товары в Беларуси.
                </p>
              </div>

              <Link
                to="/"
                className="shrink-0 rounded-xl bg-white px-6 py-3 font-bold text-blue-800 shadow-lg transition hover:bg-blue-50"
              >
                В каталог ZEO
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
