
export default function SupportRating({
  ratingSent,
  ratingSkipped,
  selectedRating,
  setSelectedRating,
  ratingComment,
  setRatingComment,
  ratingSending,
  ratingOptions,
  closingTags,
  selectedClosingTag,
  setSelectedClosingTag,
  onRating,
  onSkipRating,
}) {
  // Отдельный экран после отправки оценки или её пропуска
  if (ratingSent) {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 text-5xl">💚</div>

        {ratingSkipped ? (
          <>
            <h3 className="text-2xl font-bold text-slate-900">
              Спасибо за обращение!
            </h3>

            <p className="mt-2 max-w-72 text-sm leading-6 text-slate-500">
              Надеемся, мы смогли вам помочь! Будем рады видеть вас снова.
            </p>
          </>
        ) : (
          <>
            <h3 className="text-2xl font-bold text-slate-900">
              Спасибо за оценку!
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Ваш отзыв помогает нам делать поддержку ZEO лучше.
            </p>

            {selectedRating && (
              <div className="mt-4 text-5xl">
                {ratingOptions.find(
                  (item) => item.value === selectedRating
                )?.emoji}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <>
      <h3 className="text-2xl font-bold text-slate-900">
        Разговор завершён
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        Спасибо, что обратились в нашу поддержку!
      </p>

      <div className="mt-4 w-full max-w-80 shrink-0">
        <p className="text-sm font-semibold text-slate-800">
          Как вам обслуживание?
        </p>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {closingTags.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={selectedClosingTag === tag}
              onClick={() => {
                setSelectedClosingTag(tag);
                setRatingComment(tag);
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                selectedClosingTag === tag
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          {ratingOptions.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-label={item.label}
              aria-pressed={selectedRating === item.value}
              onClick={() => setSelectedRating(item.value)}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl text-2xl transition ${
                selectedRating === item.value
                  ? "scale-110 bg-white shadow-lg"
                  : "bg-white/60 hover:bg-white"
              }`}
            >
              {item.emoji}
            </button>
          ))}
        </div>

        <div className="mt-2 text-center text-xs text-slate-500">
          {ratingOptions.find(
            (item) => item.value === selectedRating
          )?.label}
        </div>

        <label
          htmlFor="support-rating-comment"
          className="mb-2 mt-4 block text-left text-sm font-medium text-slate-700"
        >
          Ваш отзыв — по желанию
        </label>

        <textarea
          id="support-rating-comment"
          name="supportRatingComment"
          value={ratingComment}
          onChange={(event) =>
            setRatingComment(event.target.value.slice(0, 1000))
          }
          rows={3}
          maxLength={1000}
          placeholder="Что понравилось или что улучшить?"
          className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="button"
          disabled={!selectedRating || ratingSending}
          onClick={onRating}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1764d8] font-semibold text-white transition hover:bg-blue-700 disabled:bg-slate-300"
        >
          {ratingSending ? "Отправляем..." : "Оставить отзыв"}
        </button>

        <button
          type="button"
          disabled={ratingSending}
          onClick={onSkipRating}
          className="mt-3 w-full text-sm text-slate-400 hover:text-slate-600 disabled:opacity-50"
        >
          Пропустить оценку
        </button>
      </div>
    </>
  );
}
