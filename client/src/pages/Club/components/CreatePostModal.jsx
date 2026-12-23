
import {
  Plus,
  X,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

import {
  CLUB_CATEGORIES,
  MAX_IMAGES,
} from "../utils/clubHelpers";

export default function CreatePostModal({
  open,
  onClose,
  onSubmit,
  form,
  setForm,
  images = [],
  onSelectImages,
  onRemoveImage,
  creating = false,
  uploading = false,
  uploadProgress = 0,
  error = "",
}) {
  if (!open) return null;

  const availableCategories = CLUB_CATEGORIES.filter(
    (category) => category.value !== "all"
  );

  return (
    <div
      className="fixed inset-0 z-9998 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !creating) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-post-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
          <div>
            <h2
              id="create-post-title"
              className="text-xl font-black text-slate-900"
            >
              Создать публикацию
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Поделись своей идеей с сообществом
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
            aria-label="Закрыть"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 p-5 sm:p-6">
          {/* TITLE */}
          <div>
            <label
              htmlFor="club-post-title"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Заголовок
            </label>

            <input
              id="club-post-title"
              type="text"
              maxLength={150}
              required
              disabled={creating}
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  title: e.target.value,
                }))
              }
              placeholder="О чём хочешь рассказать?"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
            />

            <div className="mt-1 text-right text-xs text-slate-400">
              {form.title.length}/150
            </div>
          </div>

          {/* CATEGORY */}
          <div>
            <label
              htmlFor="club-post-category"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Категория
            </label>

            <select
              id="club-post-category"
              value={form.category}
              disabled={creating}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  category: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 disabled:bg-slate-50"
            >
              <option value="general">Общее</option>

              {availableCategories.map((category) => (
                <option
                  key={category.value}
                  value={category.value}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* TEXT */}
          <div>
            <label
              htmlFor="club-post-text"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Текст публикации
            </label>

            <textarea
              id="club-post-text"
              required
              maxLength={10000}
              rows={4}
              disabled={creating}
              value={form.text}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  text: e.target.value,
                }))
              }
              placeholder="Расскажи подробнее..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
            />

            <div className="mt-1 text-right text-xs text-slate-400">
              {form.text.length}/10000
            </div>
          </div>

          {/* IMAGES */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700">
                Фотографии
              </label>

              <span className="text-xs font-medium text-slate-400">
                {images.length}/{MAX_IMAGES}
              </span>
            </div>

            <label
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
                images.length >= MAX_IMAGES || creating
                  ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-50"
                  : "cursor-pointer border-blue-200 bg-blue-50/50 hover:border-blue-400 hover:bg-blue-50"
              }`}
            >
              <ImageIcon
                size={28}
                className="mb-2 text-blue-500"
              />

              <span className="text-sm font-bold text-slate-700">
                Добавить фотографии
              </span>

              <span className="mt-1 text-xs text-slate-400">
                JPG, PNG или WebP · до 10 МБ на файл
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={
                  images.length >= MAX_IMAGES || creating
                }
                onChange={onSelectImages}
                className="hidden"
              />
            </label>

            {/* PREVIEWS */}
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-slate-100"
                  >
                    <img
                      src={image.preview}
                      alt={`Предпросмотр ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => onRemoveImage(image.id)}
                      disabled={creating}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/70 text-white transition hover:bg-rose-600 disabled:opacity-50"
                      aria-label="Удалить фотографию"
                    >
                      <X size={16} />
                    </button>

                    <div className="absolute inset-x-0 bottom-0 truncate bg-slate-950/60 px-2 py-1 text-xs text-white">
                      {image.file.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* UPLOAD PROGRESS */}
            {uploading && (
              <div className="mt-4">
                <div className="mb-2 flex justify-between text-xs font-semibold text-blue-700">
                  <span>Загружаем фотографии...</span>
                  <span>{uploadProgress}%</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${uploadProgress}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            disabled={creating || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#142e61] to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {creating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {uploading
                  ? "Загружаем фотографии..."
                  : "Публикуем..."}
              </>
            ) : (
              <>
                <Plus size={18} />
                Опубликовать тему
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
