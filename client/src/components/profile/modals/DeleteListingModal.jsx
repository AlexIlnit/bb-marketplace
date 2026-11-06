
import { AlertTriangle, X, Trash2 } from "lucide-react";

export default function DeleteListingModal({
  listing,
  onClose,
  onConfirm,
}) {
  if (!listing) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Удаление объявления
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <p className="text-sm font-semibold text-amber-900">
                Вы действительно хотите удалить объявление?
              </p>
              <p className="mt-1 text-sm leading-5 text-amber-800">
                Это действие может быть необратимым. Объявление исчезнет из вашего профиля.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 p-3">
            <p className="text-sm font-semibold text-slate-900">
              {listing.title || "Объявление без названия"}
            </p>

            {listing.price != null && (
              <p className="mt-1 text-sm font-medium text-slate-500">
                {listing.price} BYN
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Отмена
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <Trash2 size={16} />
              Удалить объявление
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
