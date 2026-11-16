import {
  ShieldAlert,
  AlertTriangle,
  MessageCircle,
} from "lucide-react";

export default function ProfileBlockedNotice({ onContactAdmin }) {
  return (
    <section
      className="mb-6 overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm"
      role="alert"
    >
      <div className="flex items-start gap-3 border-b border-red-100 bg-red-50 p-4 sm:p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
          <ShieldAlert size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold text-red-800">
            Ваш аккаунт заблокирован
          </h2>

          <p className="mt-1 text-sm leading-6 text-red-700">
            Администрация ZEO ограничила доступ к некоторым возможностям
            вашего аккаунта.
          </p>
        </div>

        <span className="hidden rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-700 sm:inline-flex">
          Блокировка
        </span>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <div>
            <p className="text-sm font-bold text-slate-800">
              Что ограничено?
            </p>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Вы не можете размещать новые объявления, редактировать
              существующие и продвигать их в ТОП.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Если вы считаете блокировку ошибочной, обратитесь в службу поддержки.
          </p>

          <button
            type="button"
            onClick={onContactAdmin}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            <MessageCircle size={16} />
            Связаться с поддержкой
          </button>
        </div>
      </div>
    </section>
  );
}