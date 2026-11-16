
import { useEffect } from "react";
import { useNotificationStore } from "../../store/notificationStore";
import {
  Bell,
  BellRing,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Tag,
  Clock,
  ArrowRight,
  Inbox,
  Sparkles,
  Package,
  Star,
  Info,
} from "lucide-react";

const getNotificationStyle = (type = "") => {
  const value = type.toLowerCase();

  if (value.includes("message") || value.includes("chat")) {
    return {
      icon: MessageCircle,
      color: "bg-blue-50 text-blue-600 ring-blue-100",
      label: "Сообщение",
    };
  }

  if (
    value.includes("listing") ||
    value.includes("объявлен") ||
    value.includes("publish")
  ) {
    return {
      icon: Tag,
      color: "bg-violet-50 text-violet-600 ring-violet-100",
      label: "Объявление",
    };
  }

  if (
    value.includes("deal") ||
    value.includes("order") ||
    value.includes("покуп")
  ) {
    return {
      icon: Package,
      color: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      label: "Сделка",
    };
  }

  if (
    value.includes("security") ||
    value.includes("admin") ||
    value.includes("block")
  ) {
    return {
      icon: ShieldCheck,
      color: "bg-amber-50 text-amber-600 ring-amber-100",
      label: "Системное",
    };
  }

  if (value.includes("rating") || value.includes("review")) {
    return {
      icon: Star,
      color: "bg-orange-50 text-orange-600 ring-orange-100",
      label: "Отзыв",
    };
  }

  return {
    icon: Info,
    color: "bg-sky-50 text-sky-600 ring-sky-100",
    label: "Уведомление",
  };
};

const formatDate = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

export default function Notifications() {
  const { notifications, fetchNotifications } =
    useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const items = Array.isArray(notifications) ? notifications : [];

  return (
    <main className="min-h-[70vh] overflow-hidden bg-slate-50/70 pb-12">
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        {/* Заголовок */}
        <section className="relative mb-7 overflow-hidden rounded-[28px] bg-linear-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-xl shadow-blue-950/10 sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-1/3 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl" />

          <div className="relative flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner backdrop-blur">
              <BellRing size={27} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                <Sparkles size={14} />
                Ваш ZEO
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Уведомления
              </h1>

              <p className="mt-2 max-w-md text-sm leading-6 text-blue-100/80 sm:text-base">
                Всё важное о ваших объявлениях, сообщениях и активности — в одном месте.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white/90">
                <Bell size={15} />
                Всего уведомлений:{" "}
                <span className="font-bold">{items.length}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Список уведомлений */}
        <section>
          <div className="mb-4 flex items-center justify-between px-1">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Последние события
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Новости и обновления вашего аккаунта
              </p>
            </div>
            <div className="hidden h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200 sm:flex">
              <Inbox size={19} />
            </div>
          </div>

          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center shadow-sm sm:py-16">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-blue-50 text-blue-500 ring-8 ring-blue-50/50">
                <Bell size={34} strokeWidth={1.6} />
              </div>

              <h3 className="mt-6 text-lg font-bold text-slate-900">
                Пока здесь тихо
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Когда появятся новые сообщения или обновления, они будут отображаться здесь.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-xs font-medium text-slate-500">
                <CheckCircle2 size={15} className="text-emerald-500" />
                Вы ничего не пропустили
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((n) => {
                const style = getNotificationStyle(n.type);
                const Icon = style.icon;
                const date = formatDate(
                  n.createdAt || n.created_at || n.date
                );

                return (
                  <article
                    key={n._id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/60 sm:p-5"
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ${style.color} transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12`}
                      >
                        <Icon size={21} strokeWidth={2} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                            {style.label}
                          </span>

                          {n.isRead === false && (
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                              Новое
                            </span>
                          )}
                        </div>

                        <p className="wrap-break-word text-sm font-medium leading-6 text-slate-800 sm:text-base">
                          {n.message}
                        </p>

                        {date && (
                          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                            <Clock size={13} />
                            <time dateTime={n.createdAt || n.created_at || n.date}>
                              {date}
                            </time>
                          </div>
                        )}
                      </div>

                      <ArrowRight
                        size={17}
                        className="mt-1 hidden shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500 sm:block"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          ZEO — всё важное всегда под рукой
        </p>
      </div>
    </main>
  );
}
