
import {
  Flag,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  MessageSquareText,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function ReportsTab({
  reports = [],
  reportsLoading,
  reportsError,
  onRefresh,
}) {
  const statusConfig = {
    pending: {
      label: "На рассмотрении",
      icon: Clock3,
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    reviewed: {
      label: "Рассмотрена",
      icon: CheckCircle2,
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    resolved: {
      label: "Решена",
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejected: {
      label: "Отклонена",
      icon: XCircle,
      className: "bg-red-50 text-red-700 border-red-200",
    },
  };

  const pendingCount = reports.filter(
    (report) => report.status === "pending"
  ).length;

  const completedCount = reports.filter(
    (report) =>
      report.status === "resolved" ||
      report.status === "rejected" ||
      report.status === "reviewed"
  ).length;

  return (
    <div className="space-y-5">
      {/* Заголовок */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Мои жалобы
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            История отправленных обращений по объявлениям
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={reportsLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={reportsLoading ? "animate-spin" : ""}
          />
          Обновить
        </button>
      </div>

      {/* Счётчики */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-2xl font-bold text-slate-900">
            {reports.length}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Всего жалоб
          </p>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
          <p className="text-2xl font-bold text-amber-700">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs font-medium text-amber-700">
            На рассмотрении
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 sm:col-span-1">
          <p className="text-2xl font-bold text-emerald-700">
            {completedCount}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            Обработано
          </p>
        </div>
      </div>

      {/* Ошибка */}
      {reportsError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {reportsError}
        </div>
      )}

      {/* Загрузка */}
      {reportsLoading && reports.length === 0 ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14">
          <RefreshCw className="mr-3 animate-spin text-blue-600" size={20} />
          <span className="text-sm text-slate-500">
            Загружаем жалобы...
          </span>
        </div>
      ) : reports.length === 0 ? (
        /* Пустой список */
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
            <Flag size={25} className="text-slate-400" />
          </div>

          <h3 className="text-lg font-semibold text-slate-900">
            Жалоб пока нет
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Здесь будут отображаться жалобы, которые вы отправляли на объявления.
          </p>
        </div>
      ) : (
        /* Список */
        <div className="space-y-3">
          {reports.map((report) => {
            const config =
              statusConfig[report.status] || statusConfig.pending;

            const StatusIcon = config.icon;

            const listing =
              report.listing && typeof report.listing === "object"
                ? report.listing
                : null;

            const reason =
              typeof report.reason === "object"
                ? report.reason?.text
                : report.reason;

            const adminComment =
              typeof report.adminComment === "object"
                ? report.adminComment?.text
                : report.adminComment;

            return (
              <div
                key={report._id}
                id={`report-${report._id}`}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Жалоба от{" "}
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleDateString(
                            "ru-RU"
                          )
                        : "—"}
                    </p>

                    <h3 className="mt-1 font-semibold text-slate-900">
                      {listing?.title || "Объявление недоступно"}
                    </h3>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.className}`}
                  >
                    <StatusIcon size={14} />
                    {config.label}
                  </span>
                </div>

                {reason && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">
                      Причина жалобы
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {reason}
                    </p>
                  </div>
                )}

                {adminComment && (
                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                      <MessageSquareText size={15} />
                      Комментарий администрации
                    </div>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {adminComment}
                    </p>
                  </div>
                )}

                {listing?._id && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <Link
                      to={`/listing/${listing._id}`}
                      className="text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                    >
                      Перейти к объявлению →
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
