
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Star,
  CalendarDays,
  MessageSquareText,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  ArrowUpRight,
  Quote,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import { getUserProfile } from "../../api/userApi";
import ListingCard from "../../components/listing/ListingCard";
import MainLayout from "../../layouts/MainLayout";
import { Helmet } from "react-helmet-async";
import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import {
  deleteRating as deleteRatingApi,
  getSellerRatings,
} from "../../api/ratingApi";

import { useAuthStore } from "../../store/authStore";

export default function UserProfile() {
  
  const { id } = useParams();

  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const currentUser = useAuthStore((state) => state.user);

const isAdmin = currentUser?.role === "admin";

const [deletingRatingId, setDeletingRatingId] = useState(null);

  const siteName = settings?.siteName?.trim() || "ZEO";

  const [user, setUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [activeTab, setActiveTab] = useState("listings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await getUserProfile(id);

        if (cancelled) return;

        setUser(data.user);
        setListings(
          Array.isArray(data.listings) ? data.listings : []
        );

        try {
          const ratingsRes = await getSellerRatings(id);

          if (!cancelled) {
            setRatings(
              Array.isArray(ratingsRes.data)
                ? ratingsRes.data
                : Array.isArray(ratingsRes.data?.ratings)
                  ? ratingsRes.data.ratings
                  : []
            );
          }
        } catch (ratingsError) {
          console.error("Ошибка загрузки отзывов:", ratingsError);
          if (!cancelled) setRatings([]);
        }
      } catch (profileError) {
        console.error("Ошибка загрузки профиля:", profileError);

        if (!cancelled) {
          setError("Не удалось загрузить профиль. Попробуйте обновить страницу.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const ratingAverage = Number(user?.rating?.average || 0);
  const ratingCount = Number(user?.rating?.count || 0);

  const formatCount = (count, forms) => {
    const mod10 = count % 10;
    const mod100 = count % 100;

    if (mod100 >= 11 && mod100 <= 14) return forms[2];
    if (mod10 === 1) return forms[0];
    if (mod10 >= 2 && mod10 <= 4) return forms[1];

    return forms[2];
  };

  const formatDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getInitial = (name) =>
  name?.trim()?.charAt(0)?.toUpperCase() || "П";

  const handleDeleteRating = async (ratingId) => {
  if (!isAdmin || deletingRatingId) return;

  const confirmed = window.confirm(
    "Вы действительно хотите удалить этот отзыв?\n\n" +
    "Действие нельзя отменить. Средний рейтинг пользователя будет пересчитан."
  );

  if (!confirmed) return;

  try {
    setDeletingRatingId(ratingId);

    const { data } = await deleteRatingApi(ratingId);

    // Убираем отзыв без перезагрузки страницы
    setRatings((prev) =>
      prev.filter(
        (rating) => rating._id !== ratingId
      )
    );

    // Обновляем рейтинг в шапке профиля
    if (data.rating) {
      setUser((prev) => ({
        ...prev,
        rating: data.rating,
      }));
    }

  } catch (error) {
    console.error("Ошибка удаления отзыва:", error);

    window.alert(
      error.response?.data?.message ||
      "Не удалось удалить отзыв. Попробуйте ещё раз."
    );
  } finally {
    setDeletingRatingId(null);
  }
};

  if (loading) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="animate-pulse space-y-6">
            <div className="h-48 rounded-3xl bg-slate-200" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-64 rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error || !user) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <UserRound size={30} />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Профиль недоступен
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "Не удалось найти этого пользователя."}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Попробовать снова
          </button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Helmet>
        <title>{`Профиль ${user.name} | ${siteName} Market`}</title>
        <meta
          name="description"
          content={`Объявления и отзывы о продавце ${user.name} на ${siteName}.`}
        />
      </Helmet>


{/* ПРОФИЛЬ ПРОДАВЦА */}
<div className="mx-auto min-w-0 max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
  <section className="mb-7 overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_12px_40px_-20px_rgba(15,23,42,0.2)]">

    {/* ОБЛОЖКА И ПРОФИЛЬ */}
    <div className="relative isolate overflow-hidden bg-[#081633]">

      {/* Фон */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-l-to-br from-[#081633] via-[#142e61] to-[#1764d8]" />

      <div className="pointer-events-none absolute inset-0 z-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.09)_1px,transparent_1px)] bgsize-[30px_30px]" />

      <div className="pointer-events-none absolute -right-12 -top-24 z-0 h-72 w-72 rounded-full border-35 border-white/6" />

      <div className="pointer-events-none absolute right-[12%] top-8 z-0 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-20 left-[20%] z-0 h-48 w-72 rounded-full bg-cyan-400/15 blur-3xl" />

      {/* Верхняя строка */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-100 backdrop-blur-md sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />
          {siteName} Marketplace
        </div>

        <span className="hidden text-right text-xs font-medium text-blue-100/70 sm:block">
          Люди. Вещи. Возможности.
        </span>
      </div>

      {/* Информация о продавце поверх обложки */}
      <div className="relative z-10 px-5 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-8">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">

          
          {/* Аватар продавца */}
<div className="relative w-fit shrink-0">
  <div className="absolute -inset-2 rounded-4xl bg-blue-300/20 blur-md" />

  <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[26px] border-4 border-white/90 bg-linear-to-br from-blue-100 to-indigo-200 text-4xl font-black text-blue-700 shadow-xl sm:h-32 sm:w-32 sm:rounded-[30px] sm:text-5xl">
    {getInitial(user.name)}

    {typeof user.avatar === "string" && user.avatar.trim() !== "" && (
      <img
        src={user.avatar}
        alt={user.name || "Пользователь"}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
    )}
  </div>

  <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-[3px] border-[#142e61] bg-cyan-300 text-[#081633] shadow-lg">
    <UserRound size={17} />
  </span>
</div>

          {/* Имя и информация */}
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-cyan-300 sm:text-xs">
              ПРОФИЛЬ ПРОДАВЦА
            </p>

            <h1 className="wrap-break-word text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
              {user.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-blue-100/90 sm:text-sm">
              {user.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={15} className="shrink-0 text-cyan-300" />
                  На ZEO с {formatDate(user.createdAt)}
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Package size={15} className="shrink-0 text-cyan-300" />
                {listings.length}{" "}
                {formatCount(listings.length, [
                  "объявление",
                  "объявления",
                  "объявлений",
                ])}
              </span>
            </div>
          </div>

          {/* Рейтинг */}
          <div className="flex w-full min-w-0 shrink-0 items-center gap-3 rounded-2xl border border-white/20 bg-[#081633]/70 p-4 shadow-lg backdrop-blur-xl sm:w-auto sm:min-w-43.75 sm:flex-col sm:items-start sm:p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-400/15 text-amber-300">
              <Star size={24} className="fill-amber-300" />
            </div>

            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black leading-none tracking-tight text-white">
                  {ratingAverage.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-blue-100/70">
                  / 5
                </span>
              </div>

              <p className="mt-2 text-xs font-medium text-blue-100/80">
                {ratingCount}{" "}
                {formatCount(ratingCount, [
                  "оценка",
                  "оценки",
                  "оценок",
                ])}
              </p>
            </div>
          </div>
        </div>

        {/* Нижняя подпись */}
        <div className="mt-6 flex items-center gap-2 border-t border-white/15 pt-4 text-xs font-medium leading-5 text-blue-100/80 sm:mt-7">
          <ShieldCheck size={16} className="shrink-0 text-cyan-300" />
          <span>Общение напрямую. Покупки по всей Беларуси.</span>
        </div>
      </div>
    </div>

    {/* СТАТИСТИКА НА БЕЛОМ ФОНЕ */}
    <div className="relative z-10 bg-white px-4 py-5 sm:px-7 sm:py-7">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

        {/* Объявления */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-blue-200 hover:bg-blue-50/50 sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <ShoppingBag size={17} />
            </span>
            <span>Объявления</span>
          </div>

          <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
            {listings.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Всего в профиле
          </p>
        </div>

        {/* Отзывы */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition-colors hover:border-emerald-200 hover:bg-emerald-50/50 sm:p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <MessageSquareText size={17} />
            </span>
            <span>Отзывы</span>
          </div>

          <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
            {ratings.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            От покупателей
          </p>
        </div>

        {/* Репутация */}
        <div className="col-span-2 flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-linear-to-br from-blue-50 to-indigo-50 p-4 sm:col-span-1">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-800 sm:text-sm">
              Репутация продавца
            </p>

            <p className="mt-2 wrap-break-word text-sm font-bold text-slate-900">
              {ratingCount > 0
                ? "Есть оценки покупателей"
                : "Пока без оценок"}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              {ratingCount > 0
                ? "Отзывы помогают другим выбрать продавца"
                : "Первые оценки появятся после покупок"}
            </p>
          </div>

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-white text-blue-600 shadow-sm">
            <ShieldCheck size={24} />
          </div>
        </div>
      </div>
    </div>
  </section>
  



        {/* ВКЛАДКИ */}
        <div className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("listings")}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition sm:px-6 ${
              activeTab === "listings"
                ? "bg-[#101d3b] text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Package size={17} />
            Объявления
            <span
              className={`rounded-lg px-2 py-0.5 text-xs ${
                activeTab === "listings"
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {listings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ratings")}
            className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition sm:px-6 ${
              activeTab === "ratings"
                ? "bg-[#101d3b] text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Star size={17} />
            Отзывы
            <span
              className={`rounded-lg px-2 py-0.5 text-xs ${
                activeTab === "ratings"
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {ratings.length}
            </span>
          </button>
        </div>

        {/* ОБЪЯВЛЕНИЯ */}
        {activeTab === "listings" && (
          <section>
            {listings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <Package size={26} />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  Пока нет объявлений
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Новые объявления этого пользователя появятся здесь.
                </p>
              </div>
            ) : (
              <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {listings.map((listing) => (
                  <ListingCard
                    key={listing._id}
                    listing={listing}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ОТЗЫВЫ */}
        {activeTab === "ratings" && (
          <section className="space-y-5">

            {/* ЗАГОЛОВОК ОТЗЫВОВ */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Репутация продавца
                </div>

                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                  Отзывы покупателей
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Мнения покупателей об опыте взаимодействия с продавцом.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-amber-500 shadow-sm">
                  <Star size={25} className="fill-amber-400" />
                </div>

                <div>
                  <div className="text-2xl font-black leading-none text-slate-900">
                    {ratingAverage.toFixed(1)}
                    <span className="ml-1 text-sm font-medium text-slate-400">
                      / 5
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {ratingCount}{" "}
                    {formatCount(ratingCount, [
                      "отзыв",
                      "отзыва",
                      "отзывов",
                    ])}
                  </div>
                </div>
              </div>
            </div>

            {/* ПУСТОЙ СПИСОК */}
            {ratings.length === 0 && (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center sm:py-16">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                  <MessageSquareText size={30} />
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                  Отзывов пока нет
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Здесь появятся оценки и комментарии покупателей после того, как они оставят отзывы.
                </p>
              </div>
            )}

            {/* КАРТОЧКИ ОТЗЫВОВ */}
            <div className="space-y-4">
              {ratings.map((rating) => {
                const buyer = rating?.buyer || null;
                const buyerName =
                  buyer?.name || "Удалённый пользователь";
                const buyerAvatar =
  typeof buyer?.avatar === "string" && buyer.avatar.trim()
    ? buyer.avatar
    : null;

                const stars = Math.max(
                  0,
                  Math.min(5, Number(rating?.stars) || 0)
                );

                const hasReply = Boolean(
                  rating?.sellerReply?.text
                );

                return (
                  <article
                    key={rating?._id}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="p-4 sm:p-6">

                      {/* АВТОР И ОЦЕНКА */}
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-linear-to-br from-blue-100 to-indigo-100 text-lg font-extrabold text-blue-600 sm:h-14 sm:w-14">
  {getInitial(buyerName)}

  {buyerAvatar && (
    <img
      src={buyerAvatar}
      alt={buyerName}
      loading="lazy"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  )}
</div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="wrap-break-word font-bold text-slate-900">
                              {buyerName}
                            </h3>

                            {hasReply && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                                <ShieldCheck size={12} />
                                Продавец ответил
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <div
                              className="text-lg leading-none tracking-widest text-amber-400"
                              aria-label={`Оценка ${stars} из 5`}
                            >
                              {"★".repeat(stars)}
                              <span className="text-slate-200">
                                {"★".repeat(5 - stars)}
                              </span>
                            </div>

                            <span className="rounded-lg bg-amber-50 px-2 py-1 text-xs font-bold text-amber-700">
                              {stars}.0
                            </span>
                          </div>
                        </div>

                        
<div className="flex shrink-0 flex-col items-end gap-2">
  {rating?.createdAt && (
    <time
      dateTime={rating.createdAt}
      className="text-right text-xs leading-5 text-slate-400"
    >
      {formatDate(rating.createdAt)}
    </time>
  )}

  {isAdmin && (
    <button
      type="button"
      onClick={() => handleDeleteRating(rating._id)}
      disabled={deletingRatingId !== null}
      title="Удалить отзыв"
      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 transition hover:border-red-300 hover:bg-red-100 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {deletingRatingId === rating._id ? (
        <LoaderCircle size={14} className="animate-spin" />
      ) : (
        <Trash2 size={14} />
      )}

      {deletingRatingId === rating._id
        ? "Удаление..."
        : "Удалить отзыв"}
    </button>
  )}
</div>

                      </div>

                      {/* КОММЕНТАРИЙ */}
                      {rating?.comment ? (
                        <div className="relative mt-5 rounded-2xl bg-slate-50 p-4 sm:ml-18 sm:p-5">
                          <Quote
                            size={18}
                            className="mb-2 text-slate-300"
                          />
                          <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                            {rating.comment}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-4 text-sm italic text-slate-400 sm:ml-18">
                          Покупатель оставил оценку без комментария.
                        </p>
                      )}

                      {/* ОТВЕТ ПРОДАВЦА */}
                      {hasReply && (
                        <div className="mt-4 sm:ml-18">
                          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 sm:p-5">
                            <div className="flex items-start gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                                <MessageSquareText size={18} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-emerald-900">
                                  Ответ продавца
                                </div>

                                {rating.sellerReply.updatedAt && (
                                  <time
                                    dateTime={rating.sellerReply.updatedAt}
                                    className="mt-1 block text-xs text-emerald-700/70"
                                  >
                                    {formatDate(
                                      rating.sellerReply.updatedAt
                                    )}
                                  </time>
                                )}

                                <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-700">
                                  {rating.sellerReply.text}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ДАТА ОТЗЫВА */}
                      {rating?.createdAt && (
                        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 sm:ml-18">
                          <CalendarDays size={13} />
                          Отзыв от {formatDate(rating.createdAt)}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
