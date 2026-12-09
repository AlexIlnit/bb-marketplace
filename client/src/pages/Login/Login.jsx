import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  LockKeyhole,
  Mail,
  CheckCircle2,
  LoaderCircle,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import {
  loginUser,
  verifyLoginCode,
  resendLoginCode,
} from "../../api/authApi";

import { useAuthStore } from "../../store/authStore";

export default function Login() {
  const navigate = useNavigate();
const location = useLocation();

const setUser = useAuthStore((s) => s.setUser);

const finishLogin = (data) => {
  if (!data?.token) {
    setError("Не удалось получить токен авторизации.");
    return;
  }

  // Сохраняем пользователя и JWT.
  setUser(data, data.token);

  // Возвращаем пользователя на исходную страницу.
  const from = location.state?.from;

  const fallback =
    data.role === "admin" ? "/admin" : "/profile";

  const destination = from?.pathname
    ? {
        pathname: from.pathname,
        search: from.search || "",
        hash: from.hash || "",
      }
    : fallback;

  navigate(destination, { replace: true });
};

  const [step, setStep] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [showPassword, setShowPassword] = useState(false);

  // Таймер повторной отправки кода
  useEffect(() => {
    if (step !== "code" || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [step, resendTimer]);

  // Вход
  const submitLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await loginUser({
        email: email.trim(),
        password,
      });

      if (data.requiresPhoneCode) {
        setStep("code");
        setResendTimer(data.retryAfter || 60);
        setCode("");
        return;
      }

      if (data.token) {
  finishLogin(data);
} else {
  setError("Не удалось выполнить вход. Попробуйте ещё раз.");
}
    } catch (err) {
      setError(err.response?.data?.message || "Ошибка входа");
    } finally {
      setLoading(false);
    }
  };

  // Подтверждение кода
  const submitCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await verifyLoginCode({
        email: email.trim(),
        code,
      });

      if (!data.token) {
        setError("Сервер не вернул токен авторизации. Попробуйте ещё раз.");
        return;
      }

      finishLogin(data);
    } catch (err) {
      setError(err.response?.data?.message || "Неверный код");
    } finally {
      setLoading(false);
    }
  };

  // Повторная отправка кода
  const handleResendCode = async () => {
    if (resendTimer > 0 || loading) return;

    setError("");
    setLoading(true);

    try {
      const { data } = await resendLoginCode({
        email: email.trim(),
      });

      setResendTimer(data.retryAfter || 60);
    } catch (err) {
      const retryAfter = err.response?.data?.retryAfter;

      if (retryAfter) {
        setResendTimer(retryAfter);
      }

      setError(
        err.response?.data?.message || "Не удалось отправить код"
      );
    } finally {
      setLoading(false);
    }
  };

  // Возврат к форме входа
  const handleBack = () => {
    setStep("login");
    setCode("");
    setError("");
    setResendTimer(60);
  };

  const handleGoHome = () => navigate("/");

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#f3f6fc] px-4 py-8 sm:px-6 lg:py-12">
      {/* Декоративный фон */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-300/25 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-indigo-300/25 blur-3xl" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(#18366d 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/80 bg-white shadow-[0_25px_90px_-30px_rgba(15,35,80,0.25)] lg:min-h-150 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Левая бренд-панель — только на больших экранах */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-[#071631] via-[#102b5c] to-[#1745a0] p-10 text-white lg:flex xl:p-12">
          <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 top-32 h-48 w-48 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />

          <button
            type="button"
            onClick={handleGoHome}
            className="relative z-10 flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="ZEO — на главную"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl font-black tracking-tight text-[#102b5c] shadow-lg">
              ZEO
            </span>
            <span className="text-2xl font-extrabold tracking-tight">
              marketplace
            </span>
          </button>

          <div className="relative z-10 my-12">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur">
              <Sparkles size={15} />
              ТВОЯ ТЕРРИТОРИЯ ВЫГОДНЫХ ПОКУПОК
            </div>

            <h2 className="max-w-md text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-5xl">
              Хорошие находки
              <span className="mt-2 block text-blue-300">
                начинаются здесь.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-blue-100/80">
              Покупай, продавай и находи нужное. Общайся напрямую
              с продавцами по всей Беларуси.
            </p>

            <div className="mt-9 space-y-4">
              {[
                "Объявления со всей Беларуси",
                "Общение напрямую с продавцами",
                "Удобное управление объявлениями",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-blue-50">
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-emerald-300"
                  />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-6 text-sm text-blue-100/70">
            <ShieldCheck size={19} />
            Безопасный доступ к вашему аккаунту
          </div>
        </aside>

        {/* Правая панель */}
        <section className="flex min-w-0 flex-col justify-center px-5 py-7 sm:px-10 sm:py-10 lg:px-12 xl:px-16">
          {/* Мобильный логотип */}
          <button
            type="button"
            onClick={handleGoHome}
            className="mb-8 flex w-fit items-center gap-3 lg:hidden"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-700 to-indigo-600 text-lg font-black text-white shadow-lg shadow-blue-700/20">
              ZEO
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              marketplace
            </span>
          </button>

          {/* Заголовок */}
          <div className="mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
              {step === "login" ? (
                <LockKeyhole size={23} />
              ) : (
                <MessageSquareText size={23} />
              )}
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[34px]">
              {step === "login" ? "С возвращением!" : "Подтвердите вход"}
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              {step === "login"
                ? "Войдите в аккаунт, чтобы продолжить."
                : "Введите код подтверждения, отправленный на ваш номер телефона."}
            </p>
          </div>

          {/* Ошибка */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5 text-sm leading-5 text-red-700"
            >
              <span className="mt-0.5 shrink-0">!</span>
              <p>{error}</p>
            </div>
          )}

          {/* Форма входа */}
          {step === "login" && (
            <form onSubmit={submitLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Электронная почта
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-12 pr-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Пароль
                  </label>
                  <Link
  to="/forgot-password"
  className="text-sm font-semibold text-blue-700 transition hover:text-indigo-700"
>
  Забыли пароль?
</Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Введите пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-12 pr-12 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim() || !password}
                className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-700 to-indigo-600 px-5 font-bold text-white shadow-lg shadow-blue-700/20 transition duration-200 hover:-translate-y-0.5 hover:from-blue-800 hover:to-indigo-700 hover:shadow-xl hover:shadow-blue-700/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Проверяем данные...
                  </>
                ) : (
                  <>
                    Продолжить
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs text-slate-400">
                    Впервые на ZEO?
                  </span>
                </div>
              </div>

              <Link
                to="/register"
                className="flex h-12 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
              >
                Создать аккаунт
              </Link>
            </form>
          )}

          {/* Форма подтверждения кода */}
          {step === "code" && (
            <form onSubmit={submitCode} className="space-y-5">
              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                    <ShieldCheck size={21} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">
                      Дополнительная защита
                    </p>
                    <p className="mt-1 break-all text-sm text-slate-500">
                      Аккаунт: {email}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-code"
                  className="mb-3 block text-center text-sm font-semibold text-slate-700"
                >
                  Код из SMS
                </label>

                <input
                  id="login-code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="000000"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  disabled={loading}
                  autoFocus
                  className="h-16.5 w-full rounded-2xl border border-slate-200 bg-slate-50 text-center text-3xl font-bold tracking-[0.45em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                />

                <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                  Введите 6 цифр из полученного сообщения.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-700 to-indigo-600 px-5 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:from-blue-800 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Проверяем код...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={19} />
                    Подтвердить вход
                  </>
                )}
              </button>

              <div className="rounded-2xl bg-slate-50 px-4 py-4 text-center">
                {resendTimer > 0 ? (
                  <p className="text-sm text-slate-500">
                    Новый код можно запросить через{" "}
                    <span className="font-bold tabular-nums text-slate-800">
                      {resendTimer} сек.
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={loading}
                    className="text-sm font-bold text-blue-700 transition hover:text-blue-900 disabled:opacity-50"
                  >
                    {loading ? "Отправляем код..." : "Отправить код повторно"}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleBack}
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
              >
                <ArrowLeft size={17} />
                Вернуться ко входу
              </button>
            </form>
          )}

          {/* Нижняя навигация */}
          <div className="mt-8 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={handleGoHome}
              className="mx-auto flex items-center gap-2 rounded-lg text-sm font-medium text-slate-400 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <ArrowLeft size={16} />
              Вернуться на главную
            </button>

            <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">
              ZEO Marketplace · Покупай и продавай с удобством
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}