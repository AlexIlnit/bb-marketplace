import { useEffect, useState } from "react";
import {
  Star,
  MessageSquare,
  User,
  Calendar,
  RefreshCw,
  Trash2,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import {
  getSupportRatings,
  clearSupportRatings,
} from "../../api/adminApi";

export default function AdminSupportRatings() {
  const [operators, setOperators] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Загрузка рейтингов
  const loadRatings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSupportRatings();

      setOperators(data?.operators || []);
      setReviews(data?.reviews || []);
    } catch (err) {
      console.error(
        "Ошибка загрузки рейтинга поддержки:",
        err
      );

      setError(
        err?.response?.data?.message ||
          "Не удалось загрузить рейтинг поддержки"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRatings();
  }, []);

  // Очистка рейтингов
  const handleClearOperatorRatings = async (operator) => {
  const operatorId = operator?.operator?._id;

  if (!operatorId || clearing) return;

  const operatorName = operator.operator.name || "Оператор";
  const totalRatings = operator.totalRatings || 0;

  if (totalRatings === 0) return;

  const confirmed = window.confirm(
    `Очистить рейтинг оператора "${operatorName}"?\n\n` +
      `Будут удалены все его оценки и отзывы (${totalRatings}).\n\n` +
      `Рейтинги остальных операторов сохранятся.\n\n` +
      `Это действие невозможно отменить!`
  );

  if (!confirmed) return;

  try {
    setClearing(true);
    setError("");
    setSuccess("");

    await clearSupportRatings(operatorId);

    setSuccess(
      `Рейтинг оператора "${operatorName}" успешно очищен.`
    );

    await loadRatings();
  } catch (err) {
    console.error("Ошибка очистки рейтинга оператора:", err);

    setError(
      err?.response?.data?.message ||
        "Не удалось очистить рейтинг оператора"
    );
  } finally {
    setClearing(false);
  }
};

  // Отображение звёзд
  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={17}
            className={
              star <= Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }
          />
        ))}
      </div>
    );
  };

  // Форматирование даты
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw
          className="animate-spin text-blue-600"
          size={30}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Рейтинг поддержки
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Оценки пользователей работы операторов
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={loadRatings}
            disabled={clearing}
            className="
              inline-flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl
              bg-gray-100 hover:bg-gray-200
              text-gray-700 font-medium text-sm
              transition
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            <RefreshCw size={17} />
            Обновить
          </button>

         
        </div>
      </div>

      {/* Сообщения */}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3 flex items-center gap-2 text-sm">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Операторы */}
      {operators.length === 0 ? (
        <div className="
          bg-white rounded-2xl border border-gray-200
          p-10 text-center
        ">
          <Star
            size={42}
            className="mx-auto text-gray-300 mb-3"
          />

          <h3 className="font-semibold text-gray-800">
            Оценок пока нет
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            Здесь появится статистика после первой
            оценки оператора.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {operators.map((item) => {
            const operator = item.operator;

            const average = Number(
              item.averageRating || 0
            ).toFixed(2);

            return (
              <div
                key={String(item._id)}
                className="
                  bg-white rounded-2xl border border-gray-200
                  p-5 shadow-sm
                "
              >
                {/* Оператор */}
                <div className="flex items-center gap-4">
                  {operator?.avatar ? (
                    <img
                      src={operator.avatar}
                      alt={operator.name}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="
                      w-14 h-14 rounded-full bg-blue-100
                      flex items-center justify-center
                      text-blue-600 font-bold text-lg
                    ">
                      {operator?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900">
                      {operator?.name || "Оператор"}
                    </h3>

                    {operator?.email && (
                      <p className="text-sm text-gray-500 truncate">
                        {operator.email}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {average}
                    </div>

                    <div className="text-xs text-gray-500">
                      из 5
                    </div>
                  </div>
                </div>

                {/* Звёзды */}
                <div className="mt-4 flex items-center gap-3">
                  {renderStars(Number(item.averageRating || 0))}

                  <span className="text-sm text-gray-500">
                    {item.totalRatings === 0
                      ? "Пока нет оценок"
                      : `${item.totalRatings} ${
                          item.totalRatings === 1
                            ? "оценка"
                            : item.totalRatings < 5
                            ? "оценки"
                            : "оценок"
                        }`}
                  </span>
                </div>

                {/* Распределение */}
                <div className="mt-5 space-y-2">
                  {[
                    [5, item.fiveStars],
                    [4, item.fourStars],
                    [3, item.threeStars],
                    [2, item.twoStars],
                    [1, item.oneStar],
                  ].map(([stars, count]) => {
                    const total = Number(
                      item.totalRatings || 0
                    );

                    const percent =
                      total > 0
                        ? (Number(count || 0) / total) * 100
                        : 0;

                    return (
                      <div
                        key={stars}
                        className="flex items-center gap-2"
                      >
                        <span className="w-8 text-sm text-gray-600">
                          {stars} ★
                        </span>

                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400 rounded-full"
                            style={{
                              width: `${percent}%`,
                            }}
                          />
                        </div>

                        <span className="w-7 text-right text-xs text-gray-500">
                          {count || 0}
                        </span>
                      </div>
                    );
                  })}
                {/* Очистка рейтинга конкретного оператора */}
<div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
  <button
    onClick={() => handleClearOperatorRatings(item)}
    disabled={
      clearing ||
      Number(item.totalRatings || 0) === 0
    }
    className="
      inline-flex items-center justify-center gap-2
      px-3 py-2 rounded-xl
      text-sm font-medium
      text-red-600 bg-red-50
      hover:bg-red-100
      border border-red-100
      transition
      disabled:opacity-40
      disabled:cursor-not-allowed
    "
  >
    {clearing ? (
      <LoaderCircle size={16} className="animate-spin" />
    ) : (
      <Trash2 size={16} />
    )}

    Очистить рейтинг
  </button>
</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Последние отзывы */}
      <div className="
        bg-white rounded-2xl border border-gray-200
        overflow-hidden
      ">
        <div className="
          px-5 py-4 border-b border-gray-200
          flex items-center gap-2
        ">
          <MessageSquare
            size={20}
            className="text-blue-600"
          />

          <h3 className="font-bold text-gray-900">
            Последние отзывы
          </h3>

          <span className="
            ml-auto text-xs font-medium
            bg-gray-100 text-gray-600
            px-2.5 py-1 rounded-full
          ">
            {reviews.length}
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            Отзывов пока нет.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((review) => (
              <div
                key={String(review._id)}
                className="p-5"
              >
                <div className="
                  flex flex-col md:flex-row
                  md:items-start md:justify-between gap-4
                ">
                  {/* Пользователь */}
                  <div className="flex items-start gap-3">
                    {review.user?.avatar ? (
                      <img
                        src={review.user.avatar}
                        alt={review.user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="
                        w-10 h-10 rounded-full bg-gray-100
                        flex items-center justify-center
                        text-gray-500
                      ">
                        <User size={18} />
                      </div>
                    )}

                    <div>
                      <div className="font-semibold text-gray-900">
                        {review.user?.name || "Пользователь"}
                      </div>

                      {review.user?.email && (
                        <div className="text-xs text-gray-500">
                          {review.user.email}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {renderStars(review.rating)}

                    <span className="font-semibold text-gray-800">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                {/* Отзыв */}
                {review.comment ? (
                  <div className="
                    mt-4 bg-gray-50 rounded-xl
                    px-4 py-3 text-sm text-gray-700
                  ">
                    «{review.comment}»
                  </div>
                ) : (
                  <div className="mt-4 text-sm text-gray-400 italic">
                    Пользователь оставил только оценку
                    без комментария.
                  </div>
                )}

                {/* Оператор и дата */}
                <div className="
                  mt-4 flex flex-col sm:flex-row
                  sm:items-center sm:justify-between
                  gap-2 text-xs text-gray-500
                ">
                  <div>
                    Оператор:{" "}
                    <span className="font-medium text-gray-700">
                      {review.operator?.name || "—"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {formatDate(review.ratedAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}