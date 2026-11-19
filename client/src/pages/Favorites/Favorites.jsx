
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Heart,
  Search,
  ArrowRight,
  Sparkles,
  Bookmark,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";
import ListingCard from "../../components/listing/ListingCard";
import { useFavoriteStore } from "../../store/favoriteStore";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";

export default function Favorites() {
  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const siteName = settings?.siteName?.trim() || "ZEO";

  const { favorites, fetchFavorites } = useFavoriteStore();

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const favoriteItems = (favorites || []).filter(
    (fav) => fav?.listing
  );

  return (
    <MainLayout>
      <Helmet>
        <title>{`Избранное | ${siteName} — доска объявлений`}</title>
        <meta
          name="description"
          content="Ваши избранные объявления на ZEO. Сохраняйте понравившиеся товары и услуги, чтобы легко найти их снова."
        />
      </Helmet>

      <div className="mx-auto w-full max-w-360 min-w-0 pb-5 pt-5">
        {/* Верхний блок */}
        <section className="relative mb-8 overflow-hidden rounded-[28px] bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800 px-5 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-8 sm:py-9 lg:px-10">
          {/* Декоративные элементы */}
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-blue-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                <Sparkles size={14} />
                Ваш выбор на ZEO
              </div>

              <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[42px]">
                Избранное
                <Heart
                  size={30}
                  strokeWidth={1.8}
                  className="shrink-0 fill-rose-400/20 text-rose-300"
                />
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Всё, что понравилось, — в одном месте.
                Возвращайтесь к объявлениям, когда удобно.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                <Bookmark size={23} className="text-blue-100" />
              </div>

              <div>
                <p className="text-2xl font-bold tabular-nums">
                  {favoriteItems.length}
                </p>
                <p className="text-xs text-blue-100">
                  {favoriteItems.length === 1
                    ? "объявление"
                    : favoriteItems.length >= 2 &&
                        favoriteItems.length <= 4
                      ? "объявления"
                      : "объявлений"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Заголовок списка */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Сохранённые объявления
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ваши товары и находки
            </p>
          </div>

          {favoriteItems.length > 0 && (
            <Link
              to="/"
              className="group inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Найти ещё
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          )}
        </div>

        {/* Список или пустое состояние */}
        {favoriteItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {favoriteItems.map((fav) => (
              <div
                key={fav._id}
                className="min-w-0"
              >
                <ListingCard listing={fav.listing} />
              </div>
            ))}
          </div>
        ) : (
          <section className="relative overflow-hidden rounded-[28px] border border-slate-200/80 bg-white px-5 py-12 text-center shadow-sm sm:px-8 sm:py-16">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-50 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-indigo-50 blur-3xl" />

            <div className="relative mx-auto flex max-w-md flex-col items-center">
              <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-[30px] bg-linear-to-br from-blue-50 to-indigo-100 ring-1 ring-blue-100">
                <Heart
                  size={42}
                  strokeWidth={1.6}
                  className="text-blue-600"
                />
                <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-rose-100 text-rose-500">
                  <Bookmark size={14} />
                </span>
              </div>

              <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Здесь пока пусто
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
                Добавляйте понравившиеся объявления в избранное
                с помощью значка сердечка. Они появятся здесь,
                и вам не придётся искать их заново.
              </p>

              <Link
                to="/"
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-700 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-700/25 active:translate-y-0"
              >
                <Search size={18} />
                Перейти к объявлениям
                <ArrowRight size={16} />
              </Link>

              <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
                <Heart size={14} />
                <span>Ваши любимые находки всегда под рукой</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
