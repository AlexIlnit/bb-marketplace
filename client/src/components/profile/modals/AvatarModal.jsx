
import {
  Camera,
  ImagePlus,
  X,
  Upload,
  UserRound,
} from "lucide-react";

export default function AvatarModal({
  open,
  user,
  imagePreview,
  imageFile,
  uploading,
  onFileChange,
  onClose,
  onUpload,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-110 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !uploading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Camera size={20} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Фотография профиля
              </h2>
              <p className="text-xs text-slate-500">
                Изменение аватара
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-lg ring-1 ring-slate-200">
                {imagePreview || user?.avatar ? (
                  <img
                    src={imagePreview || user.avatar}
                    alt="Аватар профиля"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.src = "/default-avatar.png";
                    }}
                  />
                ) : (
                  <UserRound size={54} className="text-slate-300" />
                )}
              </div>

              <div className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-blue-600 text-white">
                <Camera size={17} />
              </div>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-900">
              {user?.name || "Пользователь"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Выберите фотографию для профиля
            </p>
          </div>

          <label className="mt-6 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 transition hover:border-blue-300 hover:bg-blue-50/50">
            <ImagePlus size={27} className="text-blue-600" />

            <span className="mt-2 text-sm font-semibold text-slate-800">
              {imageFile ? "Выбрать другое фото" : "Выбрать фотографию"}
            </span>

            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG или WebP
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={uploading}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Отмена
            </button>

            <button
              type="button"
              onClick={onUpload}
              disabled={!imageFile || uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload size={16} />
              {uploading ? "Загрузка..." : "Сохранить фото"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
