
import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  TrendingDown,
  Sparkles,
  Clock3,
  ArrowDownWideNarrow,
  RefreshCw,
  MapPin,
  Tag,
  Loader2,
  AlertCircle,
  ChevronDown,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import ListingCard from "../components/listing/ListingCard";
import { getPriceDropListings } from "../api/listingApi";
import { useListingStore } from "../store/listingStore";
import { useCategoryStore } from "../store/categoryStore";

const PAGE_SIZE = 24;

const formatPrice = (value) =>
  new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0) + " BYN";

const getDiscount = (listing) => {
  const previous = Number(listing.previousPrice);
  const current = Number(listing.price);

  if (!previous || previous <= current) return null;

  return {
    amount: previous - current,
    percent: Math.round(((previous - current) / previous) * 100),
  };
};

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
  }).format(date);
};

function PriceDropPage() {
  // География из общего хранилища
  const city = useListingStore((state) => state.city);
  const region = useListingStore((state) => state.region);

  // Категории из MongoDB
  const categories = useCategoryStore((state) => state.categories);
  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories
  );
  const getCategoryPath = useCategoryStore(
    (state) => state.getCategoryPath
  );

  // Состояние страницы
  const [listings, setListings] = useState([]);
  const [sort, setSort] = useState("recent");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Загружаем категории при открытии страницы
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Формируем список категорий с полным путём
  const categoryOptions = useMemo(() => {
    return categories
      .filter((category) => category.slug)
      .map((category) => {
        const path = getCategoryPath(category._id);

        return {
          value: category.slug,
          label:
            path.map((item) => item.name).join(" / ") ||
            category.name,
        };
      })
      .sort((a, b) =>
        a.label.localeCompare(b.label, "ru")
      );
  }, [categories, getCategoryPath]);

  // Параметры API
  const getParams = useCallback(
    (pageNumber) => {
      const params = {
        page: pageNumber,
        limit: PAGE_SIZE,
        sort,
      };

      if (selectedCategory) {
        params.category = selectedCategory;
      }

      if (
        city &&
        city !== "Все города" &&
        city !== "Вся Беларусь" &&
        city !== "Все области"
      ) {
        params.city = city;
      } else if (
        region &&
        region !== "Вся Беларусь" &&
        region !== "Все области" &&
        region !== "Все города"
      ) {
        params.region = region;
      }

      return params;
    },
    [city, region, sort, selectedCategory]
  );

  // Загрузка первой страницы
  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setPage(1);

      const response = await getPriceDropListings(
        getParams(1)
      );

      const data = response.data || {};

      setListings(
        Array.isArray(data.listings) ? data.listings : []
      );

      setTotal(Number(data.total) || 0);
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      console.error("PRICE DROP LOAD ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Не удалось загрузить предложения. Попробуйте ещё раз."
      );

      setListings([]);
      setTotal(0);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [getParams]);

  // Автоматическая перезагрузка при изменении фильтров
  useEffect(() => {
    loadListings();
  }, [loadListings]);

  // Изменение сортировки
  const handleSortChange = (event) => {
    setSort(event.target.value);
  };

  // Изменение категории
  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
  };

  // Сброс фильтров категории
  const handleResetCategory = () => {
    setSelectedCategory("");
  };

  // Загрузка следующих объявлений
  const handleLoadMore = async () => {
    if (loadingMore || !hasMore || loading) return;

    const nextPage = page + 1;

    try {
      setLoadingMore(true);
      setError("");

      const response = await getPriceDropListings(
        getParams(nextPage)
      );

      const data = response.data || {};

      setListings((previous) => {
        const existingIds = new Set(
          previous.map((item) => String(item._id))
        );

        const newItems = (
          Array.isArray(data.listings) ? data.listings : []
        ).filter(
          (item) => !existingIds.has(String(item._id))
        );

        return [...previous, ...newItems];
      });

      setPage(nextPage);
      setTotal(Number(data.total) || 0);
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      console.error("PRICE DROP LOAD MORE ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Не удалось загрузить следующие объявления."
      );
    } finally {
      setLoadingMore(false);
    }
  };

  // Текущая география
  const locationLabel =
    city &&
    city !== "Все города" &&
    city !== "Вся Беларусь"
      ? city
      : region &&
          region !== "Вся Беларусь" &&
          region !== "Все области"
        ? region
        : "Вся Беларусь";

  return (
    <MainLayout>
      <Helmet>
        <title>
          Ценопад ZEO — объявления со сниженной ценой
        </title>

        <meta
          name="description"
          content="Находите выгодные предложения на ZEO. Смотрите объявления, в которых продавцы снизили цену, и покупайте дешевле."
        />

        <link
          rel="canonical"
          href="https://zeo.by/price-drop"
        />
      </Helmet>

      <div className="min-h-screen bg-slate-50 pb-16">
        <div className="mx-auto max-w-7xl px-3 py-5 sm:px-5 sm:py-8 lg:px-8">

          {/* HERO */}
          <section className="relative isolate overflow-hidden rounded-[28px] bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] px-5 py-9 text-white shadow-xl shadow-blue-950/10 sm:px-9 sm:py-12">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-300/15 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="relative z-10 max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-sm font-semibold text-cyan-100 backdrop-blur">
                <Sparkles size={16} />
                Выгодные предложения ZEO
              </div>

              <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                Цены падают —
                <span className="block text-cyan-300">
                  успевай купить!
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Здесь собраны объявления, в которых продавцы
                действительно снизили цену. Выбирай, сравнивай
                и забирай выгоднее.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-950 shadow-lg">
                  <TrendingDown
                    size={18}
                    className="text-emerald-600"
                  />
                  Реальное снижение цен
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-white backdrop-blur">
                  <MapPin size={17} />
                  {locationLabel}
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-5 right-7 hidden rotate-12 sm:block">
              <div className="flex h-36 w-36 items-center justify-center rounded-full border-10 border-white/10 bg-white/5">
                <TrendingDown
                  size={78}
                  strokeWidth={1.5}
                  className="text-cyan-200"
                />
              </div>
            </div>
          </section>

          {/* SECTION HEADER */}
          <section className="mt-9">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-700">
                  <Tag size={16} />
                  Подборка выгодных покупок
                </div>

                <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Что подешевело?
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {loading
                    ? "Ищем объявления со сниженной ценой..."
                    : `Найдено предложений: ${total.toLocaleString("ru-RU")}`}
                </p>
              </div>

              {/* ФИЛЬТРЫ */}
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">

                {/* Категория */}
                <div className="relative min-w-0 sm:min-w-55">
                  <select
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                    disabled={loading && categories.length === 0}
                    aria-label="Фильтр по категории"
                    className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-10 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 disabled:opacity-50"
                  >
                    <option value="">
                      Все категории
                    </option>

                    {categoryOptions.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                {/* Сортировка */}
                <div className="relative">
                  <select
                    value={sort}
                    onChange={handleSortChange}
                    aria-label="Сортировка объявлений"
                    className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-10 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100 sm:w-auto"
                  >
                    <option value="recent">
                      Сначала новые снижения
                    </option>

                    <option value="discount">
                      Самые большие скидки
                    </option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>

                {/* Сброс категории */}
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={handleResetCategory}
                    className="h-11 rounded-xl border border-blue-100 bg-blue-50 px-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    Сбросить категорию
                  </button>
                )}

                {/* Обновить */}
                <button
                  type="button"
                  onClick={loadListings}
                  disabled={loading}
                  title="Обновить предложения"
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 sm:w-11"
                >
                  <RefreshCw
                    size={17}
                    className={loading ? "animate-spin" : ""}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle size={19} />
                {error}
              </div>

              <button
                type="button"
                onClick={loadListings}
                className="text-sm font-bold underline underline-offset-4"
              >
                Попробовать снова
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-3"
                >
                  <div className="aspect-4/3 rounded-xl bg-slate-200" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-slate-200" />
                  <div className="mt-3 h-6 w-1/2 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {/* LISTINGS */}
          {!loading && !error && listings.length > 0 && (
            <>
              <div className="mt-7 grid grid-cols-1 items-start gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {listings.map((listing) => {
                  const discount = getDiscount(listing);

                  return (
                    <article
                      key={listing._id}
                      className="min-w-0"
                    >
                      <div className="relative">
                        {discount && (
                          <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-black text-white shadow-lg">
                            <TrendingDown size={14} />
                            −{discount.percent}%
                          </div>
                        )}

                        <ListingCard listing={listing} />
                      </div>

                      {discount && (
                        <div className="mt-2 rounded-xl border border-emerald-100 bg-white px-3 py-2.5 shadow-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-500">
                              Было
                            </span>

                            <span className="text-sm font-semibold text-slate-400 line-through">
                              {formatPrice(listing.previousPrice)}
                            </span>
                          </div>

                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-emerald-700">
                              Экономия
                            </span>

                            <span className="text-sm font-black text-emerald-700">
                              {formatPrice(discount.amount)}
                            </span>
                          </div>

                          {listing.priceChangedAt && (
                            <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 pt-2 text-[11px] text-slate-400">
                              <Clock3 size={12} />
                              Цена снижена{" "}
                              {formatDate(listing.priceChangedAt)}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* LOAD MORE */}
              {hasMore && (
                <div className="mt-9 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex min-w-56 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#142e61] to-[#1764d8] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                        Загружаем...
                      </>
                    ) : (
                      <>
                        Показать ещё
                        <ChevronDown size={18} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}

          {/* EMPTY */}
          {!loading && !error && listings.length === 0 && (
            <div className="mt-8 rounded-3xl border border-dashed border-blue-200 bg-white px-5 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                <TrendingDown size={38} />
              </div>

              <h3 className="mt-5 text-xl font-black text-slate-900">
                {selectedCategory
                  ? "В этой категории пока нет снижений"
                  : "Пока нет предложений со сниженной ценой"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Когда продавцы начнут снижать цены на свои
                объявления, здесь появятся выгодные предложения.
                Загляни чуть позже!
              </p>

              {selectedCategory && (
                <button
                  type="button"
                  onClick={handleResetCategory}
                  className="mt-5 rounded-xl border border-blue-200 px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  Показать все категории
                </button>
              )}

              <button
                type="button"
                onClick={loadListings}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <RefreshCw size={16} />
                Обновить
              </button>
            </div>
          )}

          {/* FOOTNOTE */}
          {!loading && listings.length > 0 && (
            <p className="mt-7 text-center text-xs text-slate-400">
              Ценопад ZEO показывает объявления с зафиксированным
              снижением цены.
            </p>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default PriceDropPage;
