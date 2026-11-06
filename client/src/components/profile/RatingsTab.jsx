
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

  return (
    <div className="space-y-6">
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

            return (
              <div
                key={rating._id}
                id={`review-${rating._id}`}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={buyer.avatar || "/default-avatar.png"}
                    alt={buyer.name || "Покупатель"}
                    onError={(event) => {
                      event.currentTarget.src = "/default-avatar.png";
                    }}
                    className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                  />

                  <div className="min-w-0 flex-1">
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

                    {rating.comment && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {rating.comment}
                      </p>
                    )}

                    {rating.sellerReply && (
  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
    <p className="mb-1 text-xs font-semibold text-blue-700">
      Ответ продавца
    </p>

    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
      {typeof rating.sellerReply === "object"
        ? rating.sellerReply.text
        : rating.sellerReply}
    </p>

    {typeof rating.sellerReply === "object" &&
      rating.sellerReply.createdAt && (
        <p className="mt-2 text-xs text-slate-400">
          {new Date(rating.sellerReply.createdAt).toLocaleDateString("ru-RU")}
        </p>
      )}
  </div>
)}

                    {!rating.sellerReply &&
                      !isBlocked &&
                      (replyRatingId === rating._id ? (
                        <div className="mt-4 space-y-3">
                          <textarea
                            value={replyText}
                            onChange={(event) =>
                              setReplyText(event.target.value)
                            }
                            maxLength={1000}
                            rows={3}
                            placeholder="Напишите ответ на отзыв..."
                            className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                          />

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-slate-400">
                              {replyText.length}/1000
                            </span>

                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyRatingId(null);
                                  setReplyText("");
                                }}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                              >
                                Отмена
                              </button>

                              <button
                                type="button"
                                disabled={
                                  replyLoading ||
                                  !replyText.trim()
                                }
                                onClick={() => onReply(rating._id)}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {replyLoading ? "Отправка..." : "Ответить"}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReplyRatingId(rating._id);
                            setReplyText("");
                          }}
                          className="mt-4 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                        >
                          Ответить на отзыв
                        </button>
                      ))}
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
