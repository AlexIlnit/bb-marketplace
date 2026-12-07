
import {
  AlertCircle,
  Check,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";

import PendingPostCard from "./PendingPostCard";

export default function ModerationPanel({
  posts = [],
  pagination = {},
  loading = false,
  error = "",
  message = "",
  actionError = "",
  processingPost = null,
  onRefresh,
  onApprove,
  onDelete,
  onLoadMore,
  onClearActionError,
}) {
  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-linear-to-r from-[#101d3b] to-[#1764d8] px-5 py-4 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-black">Модерация клуба</h2>
            <p className="mt-0.5 text-xs text-blue-100">
              Проверка новых публикаций участников
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold">
            Ожидают: {pagination.total || 0}
          </span>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Обновить очередь"
            aria-label="Обновить очередь модерации"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}

        {/* ACTION ERROR */}
        {actionError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle size={17} />
            <span>{actionError}</span>

            <button
              type="button"
              onClick={onClearActionError}
              className="ml-auto"
              aria-label="Закрыть сообщение"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading && posts.length === 0 && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Загружаем очередь модерации...
          </div>
        )}

        {/* LOAD ERROR */}
        {!loading && error && (
          <div className="rounded-xl bg-rose-50 p-5 text-center">
            <p className="text-sm text-rose-700">{error}</p>

            <button
              type="button"
              onClick={onRefresh}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Повторить
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && posts.length === 0 && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Check size={28} />
            </div>

            <h3 className="font-bold text-slate-800">
              Очередь пуста
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Все публикации проверены. Новых материалов пока нет.
            </p>
          </div>
        )}

        {/* PENDING POSTS */}
        {posts.length > 0 && (
          <div className="space-y-4">
            {posts.map((post) => (
              <PendingPostCard
                key={post._id}
                post={post}
                busy={processingPost === post._id}
                onApprove={onApprove}
                onDelete={onDelete}
              />
            ))}

            {/* PAGINATION */}
            {pagination.hasMore && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onLoadMore}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      Загружаем...
                    </span>
                  ) : (
                    "Показать ещё"
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
