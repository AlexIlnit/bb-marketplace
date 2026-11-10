export default function RatingsTab({
  user,
  ratings,
  isBlocked,
  replyRatingId,
  setReplyRatingId,
  replyText,
  setReplyText,
  replyLoading,
  onReply,
}) {
  const averageRating =
    ratings.length > 0
      ? (
          ratings.reduce(
            (sum, rating) => sum + Number(rating.rating || 0),
            0
          ) / ratings.length
        ).toFixed(1)
      : "0.0";

  const getReplyText = (sellerReply) => {
    return typeof sellerReply === "object"
      ? sellerReply?.text || ""
      : sellerReply || "";
  };

  const startEditing = (rating) => {
    setReplyRatingId(rating._id);
    setReplyText(getReplyText(rating.sellerReply));
  };

  const cancelEditing = () => {
    setReplyRatingId(null);
    setReplyText("");
  };

  return (
    <div className="space-y-6">
      {/* Общий рейтинг */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Общий рейтинг продавца
            </p>

            <div className="mt-2 flex items-center gap-3">
              <span className="text-4xl font-bold text-slate-900">
                {averageRating}
              </span>

              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      viewBox="0 0 24 24"
                      fill={
                        star <= Math.round(Number(averageRating))
                          ? "currentColor"
                          : "none"
                      }
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="h-5 w-5"
                    >
                      <path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
                    </svg>
                  ))}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  На основании {ratings.length} отзывов
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 px-5 py-3 text-center">
            <p className="text-2xl font-bold text-blue-700">
              {ratings.length}
            </p>
            <p className="text-xs font-medium text-blue-600">
              Отзывов
            </p>
          </div>
        </div>
      </div>

      {/* Если отзывов нет */}
      {ratings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-7 w-7 text-slate-400"
            >
              <path d="M12 3 14.7 8.5l6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
            </svg>
          </div>

          <h3 className="text-lg font-semibold text-slate-900">
            Пока нет отзывов
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Отзывы покупателей появятся здесь после завершения сделок.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {ratings.map((rating) => {
            const buyer = rating.buyer || rating.author || {};
            const hasReply = Boolean(getReplyText(rating.sellerReply));
            const isEditing = replyRatingId === rating._id;

            return (
              <div
                key={rating._id}
                id={`review-${rating._id}`}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-linear-to-br from-blue-100 to-indigo-100">
  {/* Запасной аватар */}
  <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-blue-600">
    {buyer.name?.trim()?.charAt(0)?.toUpperCase() || (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="h-6 w-6"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    )}
  </div>

  {/* Фотография пользователя — только если она есть */}
  {typeof buyer.avatar === "string" &&
    buyer.avatar.trim() !== "" && (
      <img
        src={buyer.avatar}
        alt={buyer.name || "Покупатель"}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
        className="absolute inset-0 h-full w-full rounded-full object-cover"
      />
    )}
</div>

                  <div className="min-w-0 flex-1">
                    {/* Информация об отзыве */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {buyer.name || "Покупатель"}
                        </p>

                        <p className="text-xs text-slate-500">
                          {rating.createdAt
                            ? new Date(rating.createdAt).toLocaleDateString(
                                "ru-RU"
                              )
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            viewBox="0 0 24 24"
                            fill={
                              star <= Number(rating.rating)
                                ? "currentColor"
                                : "none"
                            }
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="h-4 w-4"
                          >
                            <path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6.01L12 16.77l-5.4 2.84 1.03-6.01-4.36-4.25 6.03-.88L12 3Z" />
                          </svg>
                        ))}
                      </div>
                    </div>

                    {/* Текст отзыва */}
                    {rating.comment && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {rating.comment}
                      </p>
                    )}

                    {/* Существующий ответ продавца */}
                    {hasReply && !isEditing && (
                      <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-blue-700">
                            Ответ продавца
                          </p>

                          {!isBlocked && (
                            <button
                              type="button"
                              onClick={() => startEditing(rating)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="h-3.5 w-3.5"
                              >
                                <path d="m16 4 4 4M4 20l4-.8L19.5 7.7a2.12 2.12 0 0 0-3-3L5 16.2 4 20Z" />
                              </svg>
                              Изменить ответ
                            </button>
                          )}
                        </div>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {getReplyText(rating.sellerReply)}
                        </p>

                        {typeof rating.sellerReply === "object" &&
                          rating.sellerReply.createdAt && (
                            <p className="mt-2 text-xs text-slate-400">
                              {new Date(
                                rating.sellerReply.updatedAt ||
                                  rating.sellerReply.createdAt
                              ).toLocaleDateString("ru-RU")}
                              {rating.sellerReply.updatedAt && (
                                <span className="ml-1">(изменён)</span>
                              )}
                            </p>
                          )}
                      </div>
                    )}

                    {/* Форма ответа или редактирования */}
                    {!isBlocked && (
                      <>
                        {isEditing ? (
                          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <div className="mb-3 flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800">
                                {hasReply
                                  ? "Редактирование ответа"
                                  : "Ответ на отзыв"}
                              </p>

                              <span className="text-xs text-slate-400">
                                {replyText.length}/500
                              </span>
                            </div>

                            <textarea
                              value={replyText}
                              onChange={(event) =>
                                setReplyText(event.target.value)
                              }
                              maxLength={500}
                              rows={3}
                              placeholder="Напишите ответ на отзыв..."
                              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                            />

                            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={replyLoading}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                              >
                                Отмена
                              </button>

                              <button
                                type="button"
                                disabled={
                                  replyLoading || !replyText.trim()
                                }
                                onClick={() => onReply(rating._id)}
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {replyLoading
                                  ? "Сохранение..."
                                  : hasReply
                                    ? "Сохранить изменения"
                                    : "Отправить ответ"}
                              </button>
                            </div>
                          </div>
                        ) : (
                          !hasReply && (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyRatingId(rating._id);
                                setReplyText("");
                              }}
                              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                            >
                              Ответить на отзыв
                            </button>
                          )
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}