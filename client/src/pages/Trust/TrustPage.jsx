
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Star,
  MessageCircle,
  Users,
  Award,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  ShoppingBag,
  LockKeyhole,
  Handshake,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";
import {
  getPublicRatings,
  getRatingStats,
} from "../../api/ratingApi";

// =====================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =====================================================

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getReplyText = (reply) => {
  if (typeof reply === "object" && reply !== null) {
    return reply.text || "";
  }

  return typeof reply === "string" ? reply : "";
};

// =====================================================
// ЗВЁЗДЫ
// =====================================================

function Stars({ value = 0, size = "h-5 w-5" }) {
  const rating = Number(value) || 0;

  return (
    <div
      className="flex items-center gap-0.5 text-amber-400"
      aria-label={`Оценка ${rating} из 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rating ? "fill-current" : "fill-none"
          }`}
          strokeWidth={1.8}
        />
      ))}
    </div>
  );
}

// =====================================================
// АВАТАР
// =====================================================

function UserAvatar({ user, size = "h-12 w-12" }) {
  const [imageError, setImageError] = useState(false);

  const name = user?.name || "Пользователь";
  const avatar =
    typeof user?.avatar === "string" ? user.avatar.trim() : "";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-100 bg-linear-to-br from-blue-100 to-indigo-100 font-bold text-blue-700 ${size}`}
    >
      <span className="text-lg">
        {name.charAt(0).toUpperCase()}
      </span>

      {avatar && !imageError && (
        <img
          src={avatar}
          alt={name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

// =====================================================
// КАРТОЧКА ОТЗЫВА
// =====================================================

function ReviewCard({ rating }) {
  const author = rating.buyer || {};
  const recipient = rating.seller || {};
  const listing = rating.listing || {};

  const replyText = getReplyText(rating.sellerReply);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6">
      {/* Автор и оценка */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar user={author} />

          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">
              {author.name || "Пользователь"}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              {formatDate(rating.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <Stars value={rating.stars} size="h-4 w-4" />

          <span className="text-sm font-bold text-slate-700">
            {Number(rating.stars) || 0}.0 / 5
          </span>
        </div>
      </div>

      {/* Получатель отзыва */}

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-slate-500">
          Отзыв о пользователе:
        </span>

        <span className="font-semibold text-blue-700">
          {recipient.name || "Пользователь"}
        </span>
      </div>

      {/* Объявление */}

      {listing.title && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
          <ShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />

          <span className="text-sm text-slate-600">
            {listing.title}
          </span>
        </div>
      )}

      {/* Текст отзыва */}

      {rating.comment?.trim() ? (
        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {rating.comment}
        </p>
      ) : (
        <p className="mt-4 text-sm italic text-slate-400">
          Пользователь оставил оценку без комментария.
        </p>
      )}

      {/* Ответ продавца */}

      {replyText && (
        <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-blue-600" />

            <span className="text-sm font-semibold text-blue-800">
              Ответ пользователя
            </span>
          </div>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
            {replyText}
          </p>

          {rating.sellerReply?.createdAt && (
            <p className="mt-2 text-xs text-slate-500">
              {formatDate(
                rating.sellerReply.updatedAt ||
                  rating.sellerReply.createdAt
              )}

              {rating.sellerReply.updatedAt && " · Изменён"}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

// =====================================================
// СТАТИСТИКА
// =====================================================

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>

        <div className="min-w-0">
          <p className="text-sm text-slate-500">{label}</p>

          <p className="mt-1 text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>
      </div>

      {description && (
        <p className="mt-3 text-xs text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

// =====================================================
// ОСНОВНАЯ СТРАНИЦА
// =====================================================

export default function TrustPage() {
  const [ratings, setRatings] = useState([]);

  const [stats, setStats] = useState({
    totalReviews: 0,
    averageRating: 0,
    ratedUsers: 0,
    distribution: {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    },
  });

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Загрузка статистики

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      setStatsLoading(true);

      try {
        const { data } = await getRatingStats();

        if (!cancelled) {
          setStats({
            totalReviews: Number(data?.totalReviews) || 0,
            averageRating: Number(data?.averageRating) || 0,
            ratedUsers: Number(data?.ratedUsers) || 0,
            distribution: {
              5: Number(data?.distribution?.[5]) || 0,
              4: Number(data?.distribution?.[4]) || 0,
              3: Number(data?.distribution?.[3]) || 0,
              2: Number(data?.distribution?.[2]) || 0,
              1: Number(data?.distribution?.[1]) || 0,
            },
          });
        }
      } catch (err) {
        console.error("TRUST STATS ERROR:", err);
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Загрузка отзывов

  useEffect(() => {
    let cancelled = false;

    const loadRatings = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await getPublicRatings(page, 10);

        if (cancelled) return;

        setRatings(
          Array.isArray(data?.ratings) ? data.ratings : []
        );

        setPages(Number(data?.pagination?.pages) || 0);
        setHasMore(Boolean(data?.pagination?.hasMore));
      } catch (err) {
        console.error("TRUST RATINGS ERROR:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Не удалось загрузить отзывы. Попробуйте ещё раз."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRatings();

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const reload = () => {
    setReloadKey((previous) => previous + 1);
  };

  const totalReviews = stats.totalReviews;

  return (
    <MainLayout>
      <Helmet>
        <title>Доверие ZEO — отзывы и репутация пользователей</title>

        <meta
          name="description"
          content="Репутация пользователей ZEO, реальные отзывы после завершённых сделок и рекомендации для безопасной торговли в Беларуси."
        />

        <link
          rel="canonical"
          href="https://zeo.by/trust"
        />
      </Helmet>

      <div className="min-h-screen bg-slate-50/70">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">

          {/* HERO */}

          <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div className="max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
                  <ShieldCheck className="h-4 w-4" />
                  Репутация сообщества ZEO
                </div>

                <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                  Доверие начинается
                  <span className="block text-blue-200">
                    с честности
                  </span>
                </h1>

                <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                  Репутация формируется реальным опытом пользователей.
                  Здесь собраны отзывы, оставленные после завершённых
                  сделок на ZEO.
                </p>

                <Link
                  to="/profile"
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-800 shadow-lg transition hover:bg-blue-50"
                >
                  Моя репутация
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="hidden lg:flex">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm">
                  <ShieldCheck className="h-24 w-24 text-blue-100" strokeWidth={1.2} />
                </div>
              </div>
            </div>
          </section>

          {/* СТАТИСТИКА */}

          <section className="mt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  Репутация сообщества
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Показатели на основе опубликованных отзывов
                </p>
              </div>

              <button
                type="button"
                onClick={reload}
                disabled={loading || statsLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Обновить
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                icon={Star}
                label="Средняя оценка"
                value={
                  statsLoading
                    ? "—"
                    : `${stats.averageRating.toFixed(1)} / 5`
                }
                description="Среднее значение всех опубликованных оценок"
              />

              <StatCard
                icon={MessageCircle}
                label="Всего отзывов"
                value={
                  statsLoading
                    ? "—"
                    : totalReviews.toLocaleString("ru-RU")
                }
                description="Отзывы после завершённых сделок"
              />

              <StatCard
                icon={Users}
                label="Пользователей с рейтингом"
                value={
                  statsLoading
                    ? "—"
                    : stats.ratedUsers.toLocaleString("ru-RU")
                }
                description="Пользователи, получившие хотя бы один отзыв"
              />
            </div>
          </section>

          {/* РАСПРЕДЕЛЕНИЕ ОЦЕНОК */}

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-600" />

              <h2 className="text-lg font-bold text-slate-900">
                Распределение оценок
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Как пользователи оценивают друг друга
            </p>

            <div className="mt-6 max-w-2xl space-y-3">
              {[5, 4, 3, 2, 1].map((star) => {
                const count =
                  stats.distribution[star] || 0;

                const percentage = totalReviews
                  ? (count / totalReviews) * 100
                  : 0;

                return (
                  <div
                    key={star}
                    className="flex items-center gap-3"
                  >
                    <div className="flex w-12 shrink-0 items-center gap-1 text-sm font-semibold text-slate-700">
                      {star}
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    </div>

                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <span className="w-12 shrink-0 text-right text-xs tabular-nums text-slate-500">
                      {statsLoading ? "—" : count}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ЛЕНТА ОТЗЫВОВ */}

          <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  Отзывы пользователей
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Последние опубликованные отзывы сообщества
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                {totalReviews.toLocaleString("ru-RU")} отзывов
              </span>
            </div>

            {/* Ошибка */}

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

                  <div className="flex-1">
                    <p className="font-semibold text-red-800">
                      Не удалось загрузить отзывы
                    </p>

                    <p className="mt-1 text-sm text-red-700">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={reload}
                      className="mt-3 text-sm font-semibold text-red-800 underline"
                    >
                      Повторить загрузку
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Загрузка */}

            {loading && !error && (
              <div className="space-y-4">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-slate-200" />

                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-40 rounded bg-slate-200" />
                        <div className="h-3 w-24 rounded bg-slate-100" />
                      </div>
                    </div>

                    <div className="mt-6 h-3 w-full rounded bg-slate-100" />
                    <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            )}

            {/* Пустая лента */}

            {!loading && !error && ratings.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                  <MessageCircle className="h-8 w-8 text-blue-500" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  Пока нет отзывов
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Здесь появятся отзывы пользователей после завершения
                  сделок. Репутация сообщества начинается с каждого
                  честного отзыва.
                </p>
              </div>
            )}

            {/* Карточки */}

            {!loading && !error && ratings.length > 0 && (
              <div className="space-y-4">
                {ratings.map((rating) => (
                  <ReviewCard
                    key={rating._id}
                    rating={rating}
                  />
                ))}
              </div>
            )}

            {/* ПАГИНАЦИЯ */}

            {!loading && !error && pages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Назад
                </button>

                <span className="rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800">
                  Страница {page} из {pages}
                </span>

                <button
                  type="button"
                  disabled={!hasMore}
                  onClick={() =>
                    setPage((previous) =>
                      Math.min(pages, previous + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Далее
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>

          {/* БЕЗОПАСНОСТЬ */}

          <section className="mt-12">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Советы для безопасной торговли
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Несколько правил, которые помогут избежать неприятностей
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>

                <h3 className="mt-4 font-bold text-slate-900">
                  Проверяйте репутацию
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Изучайте отзывы, оценки и ответы пользователя
                  перед тем, как договориться о сделке.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <Handshake className="h-5 w-5 text-blue-600" />
                </div>

                <h3 className="mt-4 font-bold text-slate-900">
                  Обсуждайте условия
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Заранее согласуйте стоимость, состояние товара,
                  способ передачи и оплаты.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <LockKeyhole className="h-5 w-5 text-blue-600" />
                </div>

                <h3 className="mt-4 font-bold text-slate-900">
                  Берегите свои данные
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Не сообщайте пароли, коды подтверждения и данные
                  банковских карт посторонним.
                </p>
              </div>
            </div>
          </section>

          {/* ФИНАЛЬНЫЙ БЛОК */}

          <section className="mt-10 rounded-3xl bg-linear-to-r from-[#101d3b] to-[#1764d8] p-7 text-white sm:p-9">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  Создавайте хорошую репутацию вместе с ZEO
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Завершайте сделки, делитесь честными впечатлениями
                  и помогайте другим пользователям делать правильный выбор.
                </p>
              </div>

              <Link
                to="/profile"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
              >
                Мой профиль
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

        </div>
      </div>
    </MainLayout>
  );
}
