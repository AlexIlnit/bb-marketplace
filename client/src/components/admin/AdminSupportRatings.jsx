import { useEffect, useState } from "react";
import {
  Star,
  MessageSquare,
  User,
  Calendar,
  RefreshCw,
} from "lucide-react";

import { getSupportRatings } from "../../api/adminApi";

export default function AdminSupportRatings() {
  const [operators, setOperators] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString(
      "ru-RU",
      {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    );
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
      {/* =====================================================
          Заголовок
      ===================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Рейтинг поддержки
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Оценки пользователей работы операторов
          </p>
        </div>

        <button
          onClick={loadRatings}
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            px-4
            py-2
            rounded-xl
            bg-gray-100
            hover:bg-gray-200
            text-gray-700
            transition
          "
        >
          <RefreshCw size={17} />

          Обновить
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3">
          {error}
        </div>
      )}

      {/* =====================================================
          Операторы
      ===================================================== */}

      {operators.length === 0 ? (
        <div
          className="
            bg-white
            rounded-2xl
            border
            border-gray-200
            p-10
            text-center
          "
        >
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
            const operator =
              item.operator;

            const average =
              Number(
                item.averageRating || 0
              ).toFixed(2);

            return (
              <div
                key={String(item._id)}
                className="
                  bg-white
                  rounded-2xl
                  border
                  border-gray-200
                  p-5
                  shadow-sm
                "
              >
                {/* Оператор */}

                <div className="flex items-center gap-4">
                  {operator?.avatar ? (
                    <img
                      src={operator.avatar}
                      alt={operator.name}
                      className="
                        w-14
                        h-14
                        rounded-full
                        object-cover
                      "
                    />
                  ) : (
                    <div
                      className="
                        w-14
                        h-14
                        rounded-full
                        bg-blue-100
                        flex
                        items-center
                        justify-center
                        text-blue-600
                        font-bold
                        text-lg
                      "
                    >
                      {operator?.name
                        ?.charAt(0)
                        ?.toUpperCase() || "?"}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900">
                      {operator?.name ||
                        "Оператор"}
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
                  {renderStars(
                    Number(
                      item.averageRating || 0
                    )
                  )}

                  <span className="text-sm text-gray-500">
                    {item.totalRatings}{" "}
                    {item.totalRatings === 1
                      ? "оценка"
                      : item.totalRatings < 5
                      ? "оценки"
                      : "оценок"}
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
                  ].map(
                    ([stars, count]) => {
                      const total =
                        Number(
                          item.totalRatings || 0
                        );

                      const percent =
                        total > 0
                          ? (Number(count || 0) /
                              total) *
                            100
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
                              className="
                                h-full
                                bg-yellow-400
                                rounded-full
                              "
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
                    }
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================
          Последние отзывы
      ===================================================== */}

      <div
        className="
          bg-white
          rounded-2xl
          border
          border-gray-200
          overflow-hidden
        "
      >
        <div
          className="
            px-5
            py-4
            border-b
            border-gray-200
            flex
            items-center
            gap-2
          "
        >
          <MessageSquare
            size={20}
            className="text-blue-600"
          />

          <h3 className="font-bold text-gray-900">
            Последние отзывы
          </h3>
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
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {/* Пользователь */}

                    {review.user?.avatar ? (
                      <img
                        src={review.user.avatar}
                        alt={review.user.name}
                        className="
                          w-10
                          h-10
                          rounded-full
                          object-cover
                        "
                      />
                    ) : (
                      <div
                        className="
                          w-10
                          h-10
                          rounded-full
                          bg-gray-100
                          flex
                          items-center
                          justify-center
                          text-gray-500
                        "
                      >
                        <User size={18} />
                      </div>
                    )}

                    <div>
                      <div className="font-semibold text-gray-900">
                        {review.user?.name ||
                          "Пользователь"}
                      </div>

                      {review.user?.email && (
                        <div className="text-xs text-gray-500">
                          {review.user.email}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {renderStars(
                      review.rating
                    )}

                    <span className="font-semibold text-gray-800">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                {/* Отзыв */}

                {review.comment ? (
                  <div
                    className="
                      mt-4
                      bg-gray-50
                      rounded-xl
                      px-4
                      py-3
                      text-sm
                      text-gray-700
                    "
                  >
                    «{review.comment}»
                  </div>
                ) : (
                  <div className="mt-4 text-sm text-gray-400 italic">
                    Пользователь оставил только оценку
                    без комментария.
                  </div>
                )}

                {/* Оператор + дата */}

                <div
                  className="
                    mt-4
                    flex
                    flex-col
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                    gap-2
                    text-xs
                    text-gray-500
                  "
                >
                  <div>
                    Оператор:{" "}
                    <span className="font-medium text-gray-700">
                      {review.operator?.name ||
                        "—"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <Calendar size={14} />

                    {formatDate(
                      review.ratedAt
                    )}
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