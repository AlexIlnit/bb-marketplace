import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

import { registerUser } from "../../api/authApi";
import { CURRENT_CONSENT_VERSION } from "../../config/consent.js";

const passwordRules = [
  {
    label: "Не менее 8 символов",
    test: (value) => value.length >= 8,
  },
  {
    label: "Заглавная буква",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    label: "Строчная буква",
    test: (value) => /[a-z]/.test(value),
  },
  {
    label: "Цифра",
    test: (value) => /\d/.test(value),
  },
  {
    label: "Специальный символ",
    test: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
];

const getPasswordStrength = (password) => {
  const score = passwordRules.filter((rule) =>
    rule.test(password)
  ).length;

  if (!password) return { score: 0, label: "" };
  if (score <= 2) return { score, label: "Слабый пароль" };
  if (score <= 4) return { score, label: "Хороший пароль" };

  return { score, label: "Надёжный пароль" };
};

const formatPhone = (value) => {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("375")) {
    digits = digits.slice(3);
  }

  digits = digits.slice(0, 9);

  let result = "+375";

  if (digits.length > 0) {
    result += ` (${digits.slice(0, 2)}`;
  }

  if (digits.length >= 2) {
    result += ")";
  }

  if (digits.length > 2) {
    result += ` ${digits.slice(2, 5)}`;
  }

  if (digits.length > 5) {
    result += `-${digits.slice(5, 7)}`;
  }

  if (digits.length > 7) {
    result += `-${digits.slice(7, 9)}`;
  }

  return result;
};

const inputClass = `
  block w-full min-w-0 rounded-xl border border-slate-200
  bg-slate-50/70 py-3.5 pl-11 pr-11 text-[15px]
  text-slate-900 outline-none transition
  placeholder:text-slate-400
  hover:border-slate-300
  focus:border-blue-500 focus:bg-white
  focus:ring-4 focus:ring-blue-500/10
  disabled:cursor-not-allowed disabled:opacity-60
`;

function Field({
  id,
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  rightElement,
  inputMode,
  maxLength,
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={19}
          strokeWidth={1.8}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />

        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
              : ""
          }`}
        />

        {rightElement}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);
  const completedRules = passwordRules.filter((rule) =>
    rule.test(password)
  ).length;

  const submit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Введите имя (не менее 2 символов).");
      return;
    }

    const emailValue = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      setError("Введите корректный адрес электронной почты.");
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length !== 12 || !phoneDigits.startsWith("375")) {
      setError("Введите полный белорусский номер телефона.");
      return;
    }

    if (!passwordRules.every((rule) => rule.test(password))) {
      setError(
        "Пароль должен содержать минимум 8 символов, заглавную и строчную буквы, цифру и специальный символ."
      );
      return;
    }

    if (!agree) {
      setError("Необходимо принять условия соглашения.");
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: name.trim(),
        email: emailValue,
        phone,
        password,
        acceptedTerms: true,
        acceptedTermsVersion: CURRENT_CONSENT_VERSION,
        acceptedTermsDate: new Date(),
      });

      setSuccess(
        "Аккаунт создан! Проверьте почту и подтвердите свой email."
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Не удалось зарегистрироваться. Попробуйте ещё раз."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f7fc] px-4 py-8 sm:px-6 lg:py-12">
      {/* Фоновые акценты */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_24px_90px_-28px_rgba(15,35,80,0.22)] lg:grid-cols-[0.92fr_1.08fr]">
        {/* Левая бренд-панель */}
        <aside className="relative hidden overflow-hidden bg-[#071633] p-10 text-white lg:flex lg:min-h-195 lg:flex-col lg:justify-between xl:p-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_15%,rgba(59,130,246,0.3),transparent_42%),radial-gradient(ellipse_at_90%_85%,rgba(99,102,241,0.24),transparent_40%)]"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.12] [background-image:linear(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] bgsize-[36px_36px]"
          />

          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
              aria-label="ZEO Market — главная"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 text-xl font-black tracking-tight shadow-lg shadow-blue-500/30">
                ZEO
              </span>

              <span>
                <span className="block text-lg font-extrabold tracking-tight">
                  ZEO Market
                </span>
                <span className="block text-xs text-slate-400">
                  Твоя территория находок
                </span>
              </span>
            </Link>

            <div className="mt-20">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-400/10 px-3.5 py-2 text-xs font-semibold text-blue-200">
                <Sparkles size={14} />
                ТВОЙ МАРКЕТПЛЕЙС
              </span>

              <h1 className="mt-6 max-w-md text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-5xl">
                Хорошие находки
                <span className="mt-1 block text-blue-400">
                  начинаются здесь.
                </span>
              </h1>

              <p className="mt-5 max-w-sm text-[15px] leading-7 text-slate-300">
                Создай аккаунт, находи нужные вещи и общайся с продавцами
                напрямую по всей Беларуси.
              </p>
            </div>

            {/* Карточка преимуществ */}
            <div className="mt-12 space-y-3">
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
                  <ShoppingBag size={21} />
                </span>
                <div>
                  <p className="font-semibold">Всё в одном месте</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Вещи, услуги и выгодные предложения
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-400/15 text-indigo-300">
                  <MessageCircle size={21} />
                </span>
                <div>
                  <p className="font-semibold">Общение напрямую</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Удобный чат с продавцами
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <MapPin size={21} />
                </span>
                <div>
                  <p className="font-semibold">По всей Беларуси</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Находи предложения рядом и в других городах
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-12 flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={16} />
            <span>Твой аккаунт начинается с безопасной регистрации</span>
          </div>
        </aside>

        {/* Правая панель регистрации */}
        <section className="min-w-0 px-5 py-7 sm:px-9 sm:py-10 lg:px-12 lg:py-12 xl:px-14">
          <div className="mx-auto max-w-md">
            <div className="mb-8 flex items-center justify-between gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <ArrowLeft size={17} />
                <span>На главную</span>
              </Link>

              <Link
                to="/login"
                className="shrink-0 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
              >
                Войти
              </Link>
            </div>

            <div className="mb-7">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 lg:hidden">
                <ShoppingBag size={24} />
              </div>

              <p className="mb-2 text-sm font-semibold text-blue-600">
                Добро пожаловать в ZEO
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[34px]">
                Создать аккаунт
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Заполни данные ниже — и открывай для себя больше возможностей.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm leading-5 text-red-700"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">
                  !
                </span>
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    size={22}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                  <div>
                    <p className="font-semibold text-emerald-800">
                      Регистрация завершена
                    </p>
                    <p className="mt-1 text-sm leading-5 text-emerald-700">
                      {success}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("/login?verify=email")}
                      className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:underline"
                    >
                      Перейти ко входу
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              <Field
                id="name"
                label="Ваше имя"
                icon={UserRound}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                placeholder="Как к вам обращаться?"
                autoComplete="name"
              />

              <Field
                id="email"
                label="Электронная почта"
                icon={Mail}
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                inputMode="email"
              />

              <Field
                id="phone"
                label="Номер телефона"
                icon={Phone}
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(formatPhone(e.target.value));
                  setError("");
                }}
                placeholder="+375 (29) 123-45-67"
                autoComplete="tel"
                inputMode="tel"
                maxLength={19}
              />

              <div>
                <Field
                  id="password"
                  label="Пароль"
                  icon={LockKeyhole}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Придумайте надёжный пароль"
                  autoComplete="new-password"
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Скрыть пароль" : "Показать пароль"
                      }
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  }
                />

                {password && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        Надёжность пароля
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          strength.score <= 2
                            ? "text-red-600"
                            : strength.score <= 4
                              ? "text-amber-600"
                              : "text-emerald-600"
                        }`}
                      >
                        {strength.label}
                      </span>
                    </div>

                    <div
                      className="flex gap-1.5"
                      role="progressbar"
                      aria-label="Надёжность пароля"
                      aria-valuemin={0}
                      aria-valuemax={5}
                      aria-valuenow={strength.score}
                    >
                      {[1, 2, 3, 4, 5].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            step <= strength.score
                              ? strength.score <= 2
                                ? "bg-red-500"
                                : strength.score <= 4
                                  ? "bg-amber-400"
                                  : "bg-emerald-500"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {passwordRules.map((rule) => {
                        const passed = rule.test(password);

                        return (
                          <div
                            key={rule.label}
                            className={`flex items-center gap-2 text-xs ${
                              passed ? "text-emerald-700" : "text-slate-500"
                            }`}
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                                passed
                                  ? "bg-emerald-100"
                                  : "bg-slate-200/70"
                              }`}
                            >
                              {passed && <Check size={11} strokeWidth={3} />}
                            </span>
                            {rule.label}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    id="acceptedTerms"
                    name="acceptedTerms"
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => {
                      setAgree(e.target.checked);
                      setError("");
                    }}
                    required
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  />

                  <span className="text-[13px] leading-6 text-slate-600">
                    Я принимаю{" "}
                    <Link
                      to="/terms"
                      className="font-semibold text-blue-600 underline-offset-4 hover:underline"
                    >
                      пользовательское соглашение
                    </Link>{" "}
                    и даю согласие на обработку{" "}
                    <Link
                      to="/personal-data"
                      className="font-semibold text-blue-600 underline-offset-4 hover:underline"
                    >
                      персональных данных
                    </Link>
                    .
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={!agree || loading || Boolean(success)}
                className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-5 py-4 text-[15px] font-bold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Создаём аккаунт...
                  </>
                ) : success ? (
                  <>
                    Аккаунт создан
                    <CheckCircle2 size={19} />
                  </>
                ) : (
                  <>
                    Зарегистрироваться
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-slate-500">
                Уже есть аккаунт?{" "}
                <Link
                  to="/login"
                  className="font-bold text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Войти
                </Link>
              </p>
            </form>

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-xs leading-5 text-slate-400">
              <ShieldCheck size={16} className="shrink-0" />
              <span>Регистрация займёт всего пару минут</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}