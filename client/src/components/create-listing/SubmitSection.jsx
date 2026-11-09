import { LoaderCircle, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function SubmitSection({
  loading,
  isEditing,
  onSubmit,
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
        <div>
          <p className="text-sm font-semibold text-blue-900">
            Почти готово!
          </p>
          <p className="mt-1 text-sm text-blue-800">
            {isEditing
              ? "После сохранения изменения будут отправлены на повторную модерацию."
              : "Проверьте информацию перед отправкой объявления на модерацию."}
          </p>
        </div>
      </div>

      <button
  type="submit"
  disabled={loading}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
>
        {loading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Сохранение...
          </>
        ) : (
          isEditing ? "Сохранить изменения" : "Опубликовать объявление"
        )}
      </button>

      <p className="mt-3 text-center text-xs leading-relaxed text-gray-500">
        Отправляя объявление, вы соглашаетесь с{" "}
        <Link
          to="/terms"
          className="font-medium text-blue-600 underline-offset-2 hover:underline"
        >
          правилами использования сервиса
        </Link>
        .
      </p>
    </div>
  );
}