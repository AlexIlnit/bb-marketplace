
import {
  X,
  Send,
  Loader2,
  MessageCircle,
  MessageSquare,
  Trash2,
} from "lucide-react";

import Avatar from "./Avatar";
import { formatDate, getAuthorName } from "../utils/clubHelpers";

export default function CommentsModal({
  open,
  post,
  comments = [],
  isModerator = false,
  user,
  loading = false,
  sending = false,
  processingComment = null,
  commentText = "",
  setCommentText,
  actionError = "",
  onClose,
  onSubmit,
  onDeleteComment,
  onRequireAuth,
}) {
  if (!open || !post) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="min-w-0 pr-3">
            <h2 className="font-black text-slate-900">
              Обсуждение
            </h2>
            <p className="mt-1 truncate text-sm text-slate-500">
              {post.title}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100"
            aria-label="Закрыть"
          >
            <X size={21} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          
{/* ORIGINAL POST */}
<div className="overflow-hidden rounded-xl bg-slate-50">
  <div className="p-4">
    <div className="mb-3 flex items-center gap-3">
      <Avatar author={post.author} />

      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-slate-900">
          {getAuthorName(post.author)}
        </div>

        <div className="text-xs text-slate-500">
          {formatDate(post.createdAt)}
        </div>
      </div>
    </div>

    <h3 className="mb-2 font-bold text-slate-900">
      {post.title}
    </h3>

    <p className="whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
      {post.text}
    </p>
  </div>

  {/* ФОТОГРАФИИ АВТОРА */}
  {Array.isArray(post.images) && post.images.length > 0 && (
    <div className="grid grid-cols-2 gap-2 px-4 pb-4 sm:grid-cols-3">
      {post.images.map((image, index) => (
        <div
          key={`${image}-${index}`}
          className="relative aspect-square overflow-hidden rounded-xl bg-slate-200"
        >
          <img
            src={image}
            alt={`Фото публикации ${index + 1}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      ))}
    </div>
  )}
</div>


          {/* COMMENTS TITLE */}
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-blue-600" />
            <h3 className="font-black text-slate-900">
              Комментарии ({comments.length})
            </h3>
          </div>

          {/* COMMENTS LOADING */}
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-400">
              <Loader2
                size={22}
                className="mx-auto mb-2 animate-spin"
              />
              Загружаем комментарии...
            </div>
          ) : comments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center">
              <MessageCircle
                size={30}
                className="mx-auto mb-2 text-slate-300"
              />
              <p className="text-sm font-semibold text-slate-600">
                Пока нет комментариев
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Будь первым, кто ответит!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div
                  key={comment._id}
                  className="flex items-start gap-3"
                >
                  <Avatar author={comment.author} />

                  <div className="min-w-0 flex-1 rounded-2xl bg-slate-50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {getAuthorName(comment.author)}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">
                          {formatDate(comment.createdAt)}
                        </span>

                        {isModerator && (
                          <button
                            type="button"
                            onClick={() => onDeleteComment(comment)}
                            disabled={processingComment === comment._id}
                            title="Удалить комментарий"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          >
                            {processingComment === comment._id ? (
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 whitespace-pre-line wrap-break-word text-sm leading-6 text-slate-600">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {actionError && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {actionError}
            </div>
          )}
        </div>

        {/* COMMENT FORM */}
        <form
          onSubmit={onSubmit}
          className="flex items-end gap-3 border-t border-slate-100 p-4 sm:p-5"
        >
          <textarea
            rows={2}
            maxLength={2000}
            value={commentText}
            readOnly={!user}
            onClick={() => {
              if (!user) onRequireAuth();
            }}
            onFocus={() => {
              if (!user) onRequireAuth();
            }}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={
              user
                ? "Напиши комментарий..."
                : "Войди в аккаунт, чтобы оставить комментарий"
            }
            className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 read-only:cursor-pointer read-only:bg-slate-50"
          />

          <button
            type="submit"
            disabled={user ? sending || !commentText.trim() : false}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Отправить комментарий"
          >
            {sending ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <Send size={19} />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
