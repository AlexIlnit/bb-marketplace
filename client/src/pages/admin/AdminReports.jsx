
import { useEffect, useState } from "react";
import {
  Flag,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  ExternalLink,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import axios from "../../api/axios";

const statuses = {
  new: {
    label: "Новая",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  in_review: {
    label: "На рассмотрении",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  resolved: {
    label: "Решена",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  rejected: {
    label: "Отклонена",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const filters = [
  { id: "all", label: "Все" },
  { id: "new", label: "Новые" },
  { id: "in_review", label: "На рассмотрении" },
  { id: "resolved", label: "Решённые" },
  { id: "rejected", label: "Отклонённые" },
];

const getId = (value) =>
  typeof value === "object" ? value?._id : value;

const formatDate = (date) => {
  if (!date) return "Дата не указана";

  return new Date(date).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [adminComment, setAdminComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadReports = async () => {
    try {
      setError("");
      const response = await axios.get("/reports");

      const data = response.data;
      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.reports)
          ? data.reports
          : [];

      setReports(items);

      if (selected) {
        const updated = items.find(
          (item) => String(item._id) === String(selected._id)
        );
        if (updated) setSelected(updated);
      }
    } catch (err) {
      console.error("Ошибка загрузки жалоб:", err);
      setError(
        err.response?.data?.message ||
          "Не удалось загрузить жалобы."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

const updateReport = async (status) => {
  if (!selected?._id || saving) return;

  try {
    setSaving(true);
    setError("");

    console.log("Отправка жалобы:", {
      id: selected._id,
      status,
    });

    const { data } = await axios.patch(
      `/reports/${selected._id}`,
      {
        status,
        adminComment: adminComment.trim(),
      }
    );

    console.log("Ответ сервера:", data);

    const updatedReport = data.report;

    if (!updatedReport) {
      throw new Error("Сервер не вернул обновлённую жалобу");
    }

    setReports((prev) =>
      prev.map((report) =>
        String(report._id) === String(updatedReport._id)
          ? updatedReport
          : report
      )
    );

    setSelected(null);
    setAdminComment("");
  } catch (err) {
    console.error(
      "Ошибка изменения статуса жалобы:",
      err.response?.data || err
    );

    setError(
      err.response?.data?.message ||
      err.message ||
      "Не удалось изменить статус жалобы"
    );
  } finally {
    setSaving(false);
  }
};

const deleteReport = async (report) => {
  if (!report?._id || deletingId) return;

  const confirmed = window.confirm(
    `Удалить жалобу пользователя?\n\n${
      report.listing?.title || "Объявление недоступно"
    }\n\nЭто действие нельзя отменить.`
  );

  if (!confirmed) return;

  try {
    setDeletingId(report._id);
    setError("");

    await axios.delete(`/reports/${report._id}`);

    setReports((prev) =>
      prev.filter(
        (item) => String(item._id) !== String(report._id)
      )
    );

    if (
      selected &&
      String(selected._id) === String(report._id)
    ) {
      setSelected(null);
      setAdminComment("");
    }
  } catch (err) {
    console.error(
      "Ошибка удаления жалобы:",
      err.response?.data || err
    );

    setError(
      err.response?.data?.message ||
        "Не удалось удалить жалобу"
    );
  } finally {
    setDeletingId(null);
  }
};

  const filteredReports =
    filter === "all"
      ? reports
      : reports.filter((report) => report.status === filter);

  const count = (status) =>
    reports.filter((report) => report.status === status).length;

  const openReport = (report) => {
    setSelected(report);
    setAdminComment(report.adminComment || "");
  };

  const quickReplies = [
  {
    label: "Жалоба принята",
    text: "Ваша жалоба принята и передана на рассмотрение. Спасибо, что помогаете нам поддерживать порядок на площадке!",
  },
  {
    label: "На рассмотрении",
    text: "Ваша жалоба находится на рассмотрении. Мы проверяем предоставленную информацию и сообщим о результатах после завершения проверки. Спасибо за ожидание!",
  },
  {
    label: "Нарушение подтверждено",
    text: "Спасибо за ваше обращение! Мы проверили жалобу и подтвердили нарушение правил площадки. Необходимые меры приняты.",
  },
  {
    label: "Нарушение не выявлено",
    text: "Спасибо за ваше обращение! Мы внимательно проверили информацию, однако нарушений правил площадки обнаружено не было.",
  },
  {
    label: "Недостаточно информации",
    text: "Для рассмотрения жалобы нам необходимо больше информации. Пожалуйста, уточните обстоятельства произошедшего или предоставьте дополнительные сведения.",
  },
  {
    label: "Жалоба отклонена",
    text: "К сожалению, по результатам проверки мы не нашли достаточных оснований для удовлетворения вашей жалобы. Благодарим за обращение!",
  },
  {
    label: "Благодарность",
    text: "Спасибо, что сообщили нам о возможном нарушении! Ваше участие помогает делать нашу площадку безопаснее и удобнее.",
  },
];

  return (
    <div className="space-y-5">
      {/* Заголовок */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Flag size={20} className="text-rose-600" />
            Жалобы пользователей
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Проверка обращений и контроль нарушений
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Обновить
        </button>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Всего жалоб",
            value: reports.length,
            icon: Flag,
            color: "text-blue-600 bg-blue-50",
          },
          {
            label: "Новые",
            value: count("new"),
            icon: AlertCircle,
            color: "text-rose-600 bg-rose-50",
          },
          {
            label: "На рассмотрении",
            value: count("in_review"),
            icon: Clock3,
            color: "text-amber-600 bg-amber-50",
          },
          {
            label: "Решённые",
            value: count("resolved"),
            icon: CheckCircle2,
            color: "text-emerald-600 bg-emerald-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={18} />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Фильтры */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              filter === item.id
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
            {item.id !== "all" && (
              <span className="ml-1.5 opacity-75">
                {count(item.id)}
              </span>
            )}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Список */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Загрузка жалоб...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Flag size={25} />
            </div>
            <p className="mt-4 font-bold text-slate-800">
              Жалоб пока нет
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Здесь будут отображаться обращения пользователей.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReports.map((report) => {
              const status =
                statuses[report.status] || statuses.new;

              const listing = report.listing;
              const reporter = report.reporter;

              return (
                <div
                  key={report._id}
                  className="flex flex-col gap-3 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(report.createdAt)}
                      </span>
                    </div>

                    <p className="mt-2 truncate font-bold text-slate-900">
                      {listing?.title || "Объявление недоступно"}
                    </p>

                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>
                        Причина: {report.reason || "Не указана"}
                      </span>
                      <span>
                        Автор: {reporter?.name || "Пользователь"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
  <button
    type="button"
    onClick={() => openReport(report)}
    className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
  >
    <Eye size={16} />
    Рассмотреть
  </button>

  <button
    type="button"
    onClick={() => deleteReport(report)}
    disabled={deletingId === report._id}
    title="Удалить жалобу"
    aria-label="Удалить жалобу"
    className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-white text-rose-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {deletingId === report._id ? (
      <RefreshCw size={17} className="animate-spin" />
    ) : (
      <Trash2 size={17} />
    )}
  </button>
</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Подробности жалобы */}
      {selected && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setSelected(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="font-extrabold text-slate-900">
                  Рассмотрение жалобы
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(selected.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-400">
                  ОБЪЯВЛЕНИЕ
                </p>
                <p className="mt-1 font-bold text-slate-900">
                  {selected.listing?.title || "Объявление недоступно"}
                </p>

                {getId(selected.listing) && (
                  <Link
                    to={`/listing/${getId(selected.listing)}`}
                    onClick={() => setSelected(null)}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Открыть объявление
                    <ExternalLink size={14} />
                  </Link>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">Кто пожаловался</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selected.reporter?.name || "Неизвестно"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">На кого жалоба</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {selected.reportedUser?.name || "Неизвестно"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400">
                  ПРИЧИНА ЖАЛОБЫ
                </p>
                <p className="mt-1 rounded-xl border border-slate-200 p-3 text-sm font-semibold text-slate-800">
                  {selected.reason || "Не указана"}
                </p>
              </div>

              {selected.details && (
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    ПОДРОБНОСТИ
                  </p>
                  <p className="mt-1 whitespace-pre-wrap rounded-xl border border-slate-200 p-3 text-sm leading-6 text-slate-700">
                    {selected.details}
                  </p>
                </div>
              )}

              <div>
  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
    <label className="text-xs font-bold text-slate-600">
      Комментарий администратора
    </label>

    <span className="text-[11px] text-slate-400">
      Можно выбрать готовый ответ
    </span>
  </div>

  {/* Быстрые ответы */}
  <div className="mb-3 flex flex-wrap gap-2">
    {quickReplies.map((reply) => {
      const isActive = adminComment === reply.text;

      return (
        <button
          key={reply.label}
          type="button"
          disabled={saving}
          onClick={() => setAdminComment(reply.text)}
          className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
            isActive
              ? "border-blue-500 bg-blue-50 text-blue-700"
              : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {reply.label}
        </button>
      );
    })}
  </div>

  {/* Поле комментария */}
  <textarea
    value={adminComment}
    onChange={(event) => setAdminComment(event.target.value)}
    rows={4}
    placeholder="Выберите готовый ответ или напишите свой..."
    disabled={saving}
    className="w-full resize-y rounded-xl border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
  />

  {adminComment && (
    <button
      type="button"
      onClick={() => setAdminComment("")}
      disabled={saving}
      className="mt-2 text-xs font-semibold text-slate-400 transition hover:text-rose-600"
    >
      Очистить комментарий
    </button>
  )}
</div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-5">
              {[
                {
                  id: "in_review",
                  label: "В работу",
                  icon: Clock3,
                  style: "border-amber-200 text-amber-700 hover:bg-amber-50",
                },
                {
                  id: "resolved",
                  label: "Решена",
                  icon: CheckCircle2,
                  style: "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
                },
                {
                  id: "rejected",
                  label: "Отклонить",
                  icon: XCircle,
                  style: "border-rose-200 text-rose-700 hover:bg-rose-50",
                },
              ].map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    key={action.id}
                    type="button"
                    disabled={saving}
                    onClick={() => updateReport(action.id)}
                    className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl border bg-white px-2 py-2 text-xs font-bold transition disabled:opacity-50 ${action.style}`}
                  >
                    <Icon size={15} />
                    {action.label}
                  </button>
                );
              })}

              <button
  type="button"
  disabled={saving || deletingId === selected._id}
  onClick={() => deleteReport(selected)}
  className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-2 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
>
  {deletingId === selected._id ? (
    <RefreshCw size={15} className="animate-spin" />
  ) : (
    <Trash2 size={15} />
  )}
  Удалить
</button>

              <button
                type="button"
                disabled={saving}
                onClick={() => setSelected(null)}
                className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Закрыть
              </button>
            </div>

            {saving && (
              <p className="px-4 pb-3 text-center text-xs text-slate-500">
                Сохранение изменений...
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
