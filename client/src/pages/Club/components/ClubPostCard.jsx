
import {
  Clock,
  Heart,
  MessageCircle,
  ChevronRight,
  Flame,
  Trash2,
  Loader2,
} from "lucide-react";

import Avatar from "./Avatar";
import {
  CATEGORY_LABELS,
  formatDate,
  getAuthorName,
} from "../utils/clubHelpers";

export default function ClubPostCard({
  post,
  isModerator = false,
  processing = false,
  onLike,
  onComments,
  onDelete,
}) {
  const authorName = getAuthorName(post.author);
  const categoryName =
    CATEGORY_LABELS[post.category] || post.category || "Общее";

  const liked = Boolean(post.likedByMe);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6">
      {/* Автор */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar author={post.author} />

          <div className="min-w-0">
            <div className="truncate font-bold text-slate-900">
              {authorName}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <Clock size={12} />
              <span>{formatDate(post.createdAt)}</span>

              {post.author?.role === "admin" && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-blue-600">
                    Администратор
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {(post.likeCount || 0) >= 20 && (
            <span className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600">
              <Flame size={14} />
              Популярное
            </span>
          )}

          {isModerator && (
            <button
              type="button"
              onClick={() => onDelete?.(post)}
              disabled={processing}
              title="Удалить тему"
              aria-label="Удалить тему"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
            >
              {processing ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Категория */}
      <div className="mb-3">
        <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          {categoryName}
        </span>
      </div>

      {/* Заголовок */}
      <h3 className="mb-2 text-lg font-bold leading-snug text-slate-900">
        {post.title}
      </h3>

      {/* Текст */}
      <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-500">
        {post.text}
      </p>

      {/* Фотографии */}
      {post.images?.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {post.images.slice(0, 8).map((image, index) => (
            <a
              key={`${image}-${index}`}
              href={image}
              target="_blank"
              rel="noreferrer"
              className="overflow-hidden rounded-xl bg-slate-100"
            >
              <img
                src={image}
                alt={`Изображение публикации ${index + 1}`}
                loading="lazy"
                className="aspect-square h-full w-full object-cover transition duration-300 hover:scale-105"
              />
            </a>
          ))}
        </div>
      )}

      {/* Действия */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => onLike?.(post)}
            className={`flex items-center gap-2 text-sm font-semibold transition ${
              liked
                ? "text-rose-500"
                : "text-slate-500 hover:text-rose-500"
            }`}
            aria-label="Поставить лайк"
            aria-pressed={liked}
          >
            <Heart
              size={19}
              fill={liked ? "currentColor" : "none"}
            />
            {post.likeCount || 0}
          </button>

          <button
            type="button"
            onClick={() => onComments?.(post)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
          >
            <MessageCircle size={19} />
            {post.commentCount || 0}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onComments?.(post)}
          className="flex items-center gap-1 text-sm font-bold text-blue-600 transition hover:text-blue-800"
        >
          Читать обсуждение
          <ChevronRight size={17} />
        </button>
      </div>
    </article>
  );
}
