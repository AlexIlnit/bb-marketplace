
import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Sparkles,
  RefreshCw,
  ArrowRight,
  MapPin,
  Tag,
  Compass,
  Gift,
  Search,
  PackageSearch,
  AlertCircle,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";
import ListingCard from "../../components/listing/ListingCard";
import { getFindListing } from "../../api/listingApi";

export default function FindPage() {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [foundCount, setFoundCount] = useState(0);

  const loadFind = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getFindListing();
      const listings = response.data?.listings || [];
      const found = listings[0] || null;

      setListing(found);

      if (found) {
        setFoundCount((count) => count + 1);
      }
    } catch (err) {
      console.error("FIND PAGE ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Не удалось найти объявление. Попробуйте ещё раз."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFind();
  }, [loadFind, refreshKey]);

  const handleNextFind = () => {
    setRefreshKey((value) => value + 1);
  };

  const location = listing
    ? [listing.city, listing.region]
        .filter(Boolean)
        .filter((value, index, array) => array.indexOf(value) === index)
        .join(", ")
    : "";

  const categoryName =
    typeof listing?.category === "object"
      ? listing.category?.name
      : "";

  return (
    <MainLayout>
      <Helmet>
        <title>Находка ZEO — интересные объявления Беларуси</title>
        <meta
          name="description"
          content="Открывайте случайные интересные объявления Беларуси. Находите товары и предложения, которые могут вас удивить, вместе с ZEO."
        />
        <link rel="canonical" href="https://zeo.by/find" />
      </Helmet>

      <div className="min-h-screen bg-slate-50 pb-12">
        {/* HERO — единый стиль с Радаром */}
        <section className="relative overflow-hidden bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8]">
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100 backdrop-blur">
                  <Sparkles size={17} />
                  ZEO DISCOVERY
                </div>

                <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Находка
                  <span className="text-cyan-300"> ZEO</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-blue-100 sm:text-lg">
                  Никогда не знаешь, что найдёшь сегодня.
                  Открывай случайные объявления и находи
                  интересные предложения со всей Беларуси.
                </p>

                <div className="mt-7 flex flex-wrap gap-3 text-sm text-blue-100">
                  <span className="flex items-center gap-2">
                    <Compass size={16} />
                    Неожиданные открытия
                  </span>

                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    Вся Беларусь
                  </span>

                  <span className="flex items-center gap-2">
                    <Gift size={16} />
                    Новые впечатления
                  </span>
                </div>
              </div>

              <div className="hidden h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/5 shadow-2xl backdrop-blur md:flex">
                <div className="flex h-36 w-36 items-center justify-center rounded-full border border-cyan-300/50 bg-blue-400/10">
                  <Compass
                    size={88}
                    strokeWidth={1.2}
                    className="text-cyan-300"
                  />
                </div>
              </div>
            </div>

            {/* Информационная панель */}
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-300">
                  <Sparkles size={21} />
                </div>

                <div>
                  <p className="text-xs text-blue-100/70">
                    Открыто находок
                  </p>
                  <p className="text-lg font-extrabold text-white">
                    {foundCount}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-300">
                  <MapPin size={21} />
                </div>

                <div>
                  <p className="text-xs text-blue-100/70">
                    География
                  </p>
                  <p className="text-sm font-bold text-white">
                    Вся Беларусь
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT */}
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Заголовок */}
          <div className="relative -mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-600">
                  <Compass size={17} />
                  Твоя находка
                </div>

                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Что интересного сегодня?
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Случайное объявление из каталога ZEO.
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextFind}
                disabled={loading}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Найти ещё
              </button>
            </div>
          </div>

          {/* СЛУЧАЙНОЕ ОБЪЯВЛЕНИЕ */}
          <section className="py-8 sm:py-10">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {listing ? "Тебе может понравиться" : "Ищем интересное"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {listing
                    ? "Посмотри, какую находку мы подготовили"
                    : "Подбираем случайное объявление из каталога"}
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 sm:flex">
                <Sparkles size={14} />
                ZEO FIND
              </div>
            </div>

            {/* LOADING */}
            {loading && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="aspect-4/3 animate-pulse bg-slate-200" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                    <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
                  </div>
                </div>

                <div className="hidden rounded-2xl border border-slate-200 bg-white p-5 sm:block">
                  <div className="flex h-full flex-col justify-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                      <Compass size={30} />
                    </div>
                    <p className="mt-4 text-center text-sm font-semibold text-slate-500">
                      Ищем твою следующую находку...
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                  <AlertCircle size={30} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  Не получилось найти
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={handleNextFind}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  <RefreshCw size={17} />
                  Попробовать снова
                </button>
              </div>
            )}

            {/* EMPTY */}
            {!loading && !error && !listing && (
              <div className="rounded-3xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm">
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
                  В каталоге пока недостаточно опубликованных объявлений.
                  Загляни немного позже.
                </p>

                <button
                  type="button"
                  onClick={handleNextFind}
                  className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Проверить ещё раз
                </button>
              </div>
            )}

            
{/* LISTING — ЦЕНТРАЛЬНАЯ КАРТОЧКА НАХОДКИ */}
{!loading && !error && listing && (
  <div key={listing._id} className="mx-auto max-w-3xl py-4 sm:py-8">
    <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-4 shadow-[0_20px_60px_-20px_rgba(30,64,175,0.2)] sm:p-7">

      {/* Декоративный фон */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-blue-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full bg-cyan-100/60 blur-3xl" />

      <div className="relative">
        {/* Заголовок */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
            <Sparkles size={16} />
            Находка ZEO
          </div>

          <span className="text-xs font-medium text-slate-400">
            Специально для тебя
          </span>
        </div>

        {/* Карточка объявления по центру */}
        <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-blue-950/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
          <ListingCard
            listing={listing}
            priority
          />
        </div>

        {/* Информация о находке */}
        <div className="mx-auto mt-6 max-w-lg text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
            <Compass size={23} />
          </div>

          <h3 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Возможно, именно то, что ты искал
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Мы нашли для тебя интересное объявление в каталоге ZEO.
            Посмотри подробнее — возможно, это твоя следующая удачная покупка!
          </p>

          {/* Характеристики */}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {categoryName && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
                <Tag size={15} className="text-blue-600" />
                {categoryName}
              </div>
            )}

            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
              <MapPin size={15} className="text-blue-600" />
              {location || "Беларусь"}
            </div>
          </div>
        </div>

        {/* Кнопка следующей находки */}
        <div className="mt-7 flex justify-center border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={handleNextFind}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#101d3b] to-[#1764d8] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/20 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Найти ещё одну находку
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  </div>
)}

          </section>

          {/* Нижний баннер */}
          <section className="mb-8 overflow-hidden rounded-3xl bg-linear-to-r from-[#101d3b] to-[#1764d8] p-7 sm:p-10">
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

              <a
                href="/"
                className="shrink-0 rounded-xl bg-white px-6 py-3 font-bold text-blue-800 shadow-lg transition hover:bg-blue-50"
              >
                В каталог ZEO
              </a>
            </div>
          </section>
        </main>
      </div>
    </MainLayout>
  );
}
