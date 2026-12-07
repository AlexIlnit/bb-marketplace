
import {
  Check,
  Loader2,
  Trash2,
} from "lucide-react";

import Avatar from "./Avatar";
import {
  CATEGORY_LABELS,
  formatDate,
  getAuthorName,
} from "../utils/clubHelpers";

export default function PendingPostCard({
  post,
  busy = false,
  onApprove,
  onDelete,
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <div className="p-4 sm:p-5">
        {/* AUTHOR */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar author={post.author} />

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {getAuthorName(post.author)}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {formatDate(post.createdAt)}
              </p>
            </div>
          </div>

          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
            Ожидает проверки
          </span>
        </div>

        {/* CATEGORY */}
        <div className="mb-2">
          <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            {CATEGORY_LABELS[post.category] || post.category || "Общее"}
          </span>
        </div>

        {/* CONTENT */}
        <h3 className="mb-2 text-base font-black text-slate-900">
          {post.title}
        </h3>

        <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
          {post.text}
        </p>

        {/* IMAGES */}
        {post.images?.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {post.images.slice(0, 8).map((image, index) => (
              <a
                key={`${image}-${index}`}
                href={image}
                target="_blank"
                rel="noreferrer"
                className="overflow-hidden rounded-xl bg-slate-200"
              >
                <img
                  src={image}
                  alt={`Фото публикации ${index + 1}`}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition hover:scale-105"
                />
              </a>
            ))}
          </div>
        )}

        {/* ACTIONS */}
        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => onDelete(post)}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            Удалить
          </button>

          <button
            type="button"
            onClick={() => onApprove(post)}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Check size={17} />
            )}
            Одобрить
          </button>
        </div>
      </div>
    </article>
  );
}
