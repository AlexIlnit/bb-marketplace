import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Eye,
  Handshake,
  LockKeyhole,
  MessageCircle,
  PackageCheck,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  WalletCards,
} from "lucide-react";

import MainLayout from "../../layouts/MainLayout";

const CHECKLISTS = {
  buyer: [
    {
      title: "Проверьте продавца",
      items: [
        "Откройте профиль и изучите историю отзывов.",
        "Посмотрите, давно ли размещены объявления и насколько они подробные.",
        "Обратите внимание на противоречия в профиле и переписке.",
      ],
    },
    {
      title: "Уточните состояние товара",
      items: [
        "Попросите дополнительные фотографии или видео товара.",
        "Уточните дефекты, комплектность и причину продажи.",
        "Согласуйте цену, место и способ передачи заранее.",
      ],
    },
    {
      title: "Безопасно оплатите покупку",
      items: [
        "По возможности осмотрите товар лично до оплаты.",
        "Не переводите предоплату незнакомому человеку под давлением.",
        "Не сообщайте коды из SMS, пароли и данные карты.",
        "Не переходите по ссылкам для получения оплаты или оформления доставки от незнакомых лиц.",
      ],
    },
  ],
  seller: [
    {
      title: "Проверьте покупателя",
      items: [
        "Посмотрите профиль покупателя и историю его активности.",
        "Обсуждайте условия сделки в переписке, чтобы сохранить договорённости.",
        "Осторожно относитесь к спешке и необычным требованиям.",
      ],
    },
    {
      title: "Подготовьте товар",
      items: [
        "Честно расскажите о состоянии и недостатках товара.",
        "Сделайте фотографии товара перед передачей.",
        "Заранее согласуйте стоимость, способ передачи и оплаты.",
      ],
    },
    {
      title: "Получите оплату безопасно",
      items: [
        "Проверяйте поступление денег в своём банковском приложении.",
        "Не доверяйте скриншотам и сообщениям об оплате.",
        "Не сообщайте коды подтверждения, пароли и данные карты.",
        "Не оплачивайте комиссии или услуги по ссылкам, присланным покупателем.",
      ],
    },
  ],
};

const SCAMS = [
  {
    title: "Ссылка для получения денег",
    text: "Вам присылают ссылку якобы для получения оплаты, подтверждения перевода или оформления доставки.",
    warning: "Не вводите данные карты, пароли и SMS-коды на страницах из таких сообщений.",
  },
  {
    title: "Поддельное подтверждение оплаты",
    text: "Покупатель показывает скриншот, чек или сообщение о переводе и торопит с передачей товара.",
    warning: "Проверяйте поступление денег самостоятельно в официальном банковском приложении.",
  },
  {
    title: "Требование предоплаты",
    text: "Продавец настаивает на срочном переводе, придумывает причины не показывать товар или отказывается от разумной проверки.",
    warning: "Не отправляйте деньги, если не можете проверить продавца и условия сделки.",
  },
  {
    title: "Запрос кода подтверждения",
    text: "Собеседник просит назвать код из SMS, мессенджера или уведомления якобы для подтверждения сделки.",
    warning: "Никому не сообщайте коды. Они могут дать доступ к вашим аккаунтам или операциям.",
  },
  {
    title: "Слишком выгодное предложение",
    text: "Цена заметно ниже обычной, а собеседник требует быстро принять решение и не задавать вопросов.",
    warning: "Не торопитесь. Проверьте товар, профиль и реальные условия передачи.",
  },
];

const SAFE_STEPS = [
  {
    icon: UserCheck,
    title: "Проверьте профиль",
    text: "Изучите отзывы, объявления и историю общения. Один положительный отзыв не гарантирует безопасность.",
  },
  {
    icon: MessageCircle,
    title: "Обсудите условия",
    text: "Зафиксируйте в переписке цену, состояние товара, комплектность, место и способ передачи.",
  },
  {
    icon: Eye,
    title: "Осмотрите товар",
    text: "Если встречаетесь лично, проверьте товар и его работоспособность до оплаты.",
  },
  {
    icon: WalletCards,
    title: "Проверьте оплату",
    text: "Убедитесь, что деньги действительно поступили. Не ориентируйтесь на скриншоты и чужие сообщения.",
  },
];

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

function Checklist({ mode }) {
  const [checked, setChecked] = useState([]);

  const groups = CHECKLISTS[mode];
  const allItems = useMemo(
    () => groups.flatMap((group) => group.items),
    [groups]
  );
  const completed = checked.length;
  const progress = allItems.length
    ? Math.round((completed / allItems.length) * 100)
    : 0;

  const toggleItem = (item) => {
    setChecked((current) =>
      current.includes(item)
        ? current.filter((value) => value !== item)
        : [...current, item]
    );
  };

  const reset = () => setChecked([]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-900">
              Чек-лист перед сделкой
            </h3>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Отмечайте пункты по мере проверки.
          </p>
        </div>

        <button
          type="button"
          onClick={reset}
          disabled={completed === 0}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Сбросить
        </button>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-700">
            Выполнено: {completed} из {allItems.length}
          </span>
          <span className="font-bold text-blue-700">{progress}%</span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Прогресс проверки"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {groups.map((group, groupIndex) => (
          <div key={group.title}>
            <h4 className="mb-3 font-bold text-slate-900">
              {groupIndex + 1}. {group.title}
            </h4>
            <div className="space-y-2">
              {group.items.map((item) => {
                const isChecked = checked.includes(item);

                return (
                  <label
                    key={item}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                      isChecked
                        ? "border-blue-200 bg-blue-50/70"
                        : "border-slate-100 bg-slate-50 hover:border-slate-200"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleItem(item)}
                      className="sr-only"
                    />
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        isChecked
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isChecked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={`text-sm leading-6 ${
                        isChecked
                          ? "text-slate-500 line-through"
                          : "text-slate-700"
                      }`}
                    >
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {completed === allItems.length && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <p className="text-sm leading-6 text-emerald-800">
            Вы прошли весь чек-лист. Сохраните внимательность и проверяйте
            информацию самостоятельно на каждом этапе сделки.
          </p>
        </div>
      )}
    </div>
  );
}

function ScamCard({ item, index }) {
  return (
    <details className="group rounded-2xl border border-slate-200 bg-white transition open:border-amber-200">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <span className="flex-1 font-bold text-slate-900">
          {index + 1}. {item.title}
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-5 sm:px-5">
        <p className="text-sm leading-7 text-slate-600">{item.text}</p>
        <div className="mt-3 rounded-xl bg-amber-50 p-3.5">
          <p className="text-sm font-semibold leading-6 text-amber-900">
            {item.warning}
          </p>
        </div>
      </div>
    </details>
  );
}

export default function TrustPage() {
  const [mode, setMode] = useState("buyer");

  return (
    <MainLayout>
      <Helmet>
        <title>Доверие и безопасность — ZEO</title>
        <meta
          name="description"
          content="Практические советы по безопасным покупкам и продажам на ZEO: проверка продавцов, защита от мошенников и чек-листы перед сделкой."
        />
        <link rel="canonical" href="https://zeo.by/trust" />
      </Helmet>

      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
          {/* Первый экран */}
          <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#101d3b] via-[#142e61] to-[#1764d8] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />

            <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-blue-100 sm:text-sm">
                  <ShieldCheck className="h-4 w-4" />
                  Безопасность сообщества ZEO
                </div>

                <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                  Покупайте и продавайте
                  <span className="block text-blue-200">
                    с большей уверенностью
                  </span>
                </h1>

                <p className="mt-5 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
                  Проверяйте информацию, распознавайте подозрительные ситуации
                  и используйте простые правила, которые помогут защитить
                  ваши деньги и личные данные.
                </p>

                <a
                  href="#checklist"
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-blue-800 shadow-lg transition hover:bg-blue-50"
                >
                  Проверить готовность к сделке
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>

              <div className="hidden lg:flex">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm">
                  <ShieldCheck
                    className="h-24 w-24 text-blue-100"
                    strokeWidth={1.2}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Ключевые правила */}
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: UserCheck,
                title: "Проверяйте профиль",
                text: "Изучайте отзывы, объявления и поведение собеседника.",
              },
              {
                icon: Eye,
                title: "Осматривайте товар",
                text: "Не оплачивайте покупку, пока не убедились в её состоянии.",
              },
              {
                icon: LockKeyhole,
                title: "Берегите данные",
                text: "Никому не сообщайте пароли и коды подтверждения.",
              },
              {
                icon: WalletCards,
                title: "Проверяйте оплату",
                text: "Убедитесь в поступлении денег самостоятельно.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                  <Icon className="h-5 w-5 text-blue-700" />
                </div>
                <h2 className="mt-4 font-bold text-slate-900">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </section>

          {/* Чек-лист */}
          <section id="checklist" className="mt-14 scroll-mt-24">
            <SectionTitle
              eyebrow="Перед каждой сделкой"
              title="Пройдите короткую проверку"
              description="Выберите свою роль. Чек-лист подскажет, на что обратить внимание до передачи товара или денег."
            />

            <div className="mt-6 inline-flex rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => setMode("buyer")}
                aria-pressed={mode === "buyer"}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "buyer"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                Я покупатель
              </button>
              <button
                type="button"
                onClick={() => setMode("seller")}
                aria-pressed={mode === "seller"}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  mode === "seller"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <PackageCheck className="h-4 w-4" />
                Я продавец
              </button>
            </div>

            <div className="mt-4">
              <Checklist key={mode} mode={mode} />
            </div>
          </section>

          {/* Схемы мошенничества */}
          <section className="mt-14">
            <SectionTitle
              eyebrow="Будьте внимательны"
              title="Как распознать мошенничество"
              description="Раскройте ситуацию, чтобы узнать, как действовать и чего не следует делать."
            />

            <div className="mt-6 grid gap-3 lg:grid-cols-2">
              {SCAMS.map((item, index) => (
                <ScamCard key={item.title} item={item} index={index} />
              ))}
            </div>
          </section>

          {/* Безопасная сделка */}
          <section className="mt-14">
            <SectionTitle
              eyebrow="От договорённости до передачи"
              title="Четыре шага безопасной сделки"
              description="Простой порядок действий, который полезно соблюдать и покупателю, и продавцу."
            />

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {SAFE_STEPS.map(({ icon: Icon, title, text }, index) => (
                <article
                  key={title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                    <Icon className="h-5 w-5 text-blue-700" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Шаг {index + 1}
                    </p>
                    <h3 className="mt-1 font-bold text-slate-900">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Что делать при подозрении */}
          <section className="mt-14">
            <div className="rounded-3xl border border-red-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50">
                  <ShieldAlert className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                    Если сделка кажется подозрительной
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Не торопитесь продолжать общение или переводить деньги.
                    Сохраните переписку и имеющиеся подтверждения.
                  </p>
                </div>
              </div>

              <ol className="mt-6 space-y-3">
                {[
                  "Прекратите перевод денег и не сообщайте новые личные данные.",
                  "Сохраните сообщения, ссылки, чеки и другие материалы.",
                  "Если вы сообщили банковские данные или коды, немедленно обратитесь в банк через официальный канал.",
                  "Если деньги уже потеряны, обратитесь в банк и правоохранительные органы.",
                  "Сообщите о подозрительном пользователе в поддержку ZEO.",
                ].map((text, index) => (
                  <li key={text} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-700">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-6 text-slate-700">
                      {text}
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                  <p className="text-sm leading-6 text-slate-600">
                    Сотрудники поддержки не должны просить у вас пароль,
                    полный номер карты или код подтверждения из SMS.
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                Для обращения воспользуйтесь виджетом поддержки на сайте ZEO.
              </p>
            </div>
          </section>

          {/* Репутация */}
          <section className="mt-14 rounded-3xl bg-linear-to-r from-[#101d3b] to-[#1764d8] p-6 text-white sm:p-9">
            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-blue-200">
                  <Handshake className="h-5 w-5" />
                  <span className="text-sm font-semibold">
                    Репутация сообщества
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  Доверие складывается из поступков
                </h2>
                <p className="mt-3 text-sm leading-7 text-blue-100">
                  Изучайте отзывы перед сделкой, выполняйте договорённости
                  и оставляйте честную обратную связь после завершения покупки
                  или продажи.
                </p>
              </div>

              <Link
                to="/profile"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 transition hover:bg-blue-50"
              >
                Перейти в профиль
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-6 text-slate-400">
            Рекомендации ZEO помогают снизить риски, но не гарантируют
            безопасность каждой сделки. Всегда самостоятельно проверяйте
            информацию, собеседника, товар и условия оплаты.
          </p>
        </div>
      </main>
    </MainLayout>
  );
}
