
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
  KeyRound,
  Check,
} from "lucide-react";

import {
  requestPasswordReset,
  resetPassword,
} from "../../api/authApi";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [email, setEmail] = useState(
    searchParams.get("email") || ""
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleGoHome = () => navigate("/");

  // Запрос ссылки для восстановления
  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      await requestPasswordReset({
        email: email.trim().toLowerCase(),
      });

      // Не раскрываем, зарегистрирован ли такой email.
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Не удалось отправить запрос. Попробуйте ещё раз."
      );
    } finally {
      setLoading(false);
    }
  };

  // Сохранение нового пароля по токену из ссылки
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Пароли не совпадают.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword({
        token,
        password,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Ссылка недействительна или срок её действия истёк."
      );
    } finally {
      setLoading(false);
    }
  };

  const isResetMode = Boolean(token);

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
        {/* Бренд-панель */}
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
              ВАШ АККАУНТ ПОД ЗАЩИТОЙ
            </div>

            <h2 className="max-w-md text-4xl font-extrabold leading-[1.15] tracking-tight xl:text-5xl">
              Вернись к своим
              <span className="mt-2 block text-blue-300">
                хорошим находкам.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-base leading-7 text-blue-100/80">
              Восстанови доступ к аккаунту и продолжай
              покупать, продавать и общаться на ZEO Marketplace.
            </p>

            <div className="mt-9 space-y-4">
              {[
                "Безопасное восстановление доступа",
                "Защита личных данных",
                "Быстрый возврат к объявлениям",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-blue-50"
                >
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

        {/* Основная панель */}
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

          {/* Иконка */}
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
            {success ? (
              <CheckCircle2 size={24} />
            ) : isResetMode ? (
              <KeyRound size={24} />
            ) : (
              <LockKeyhole size={23} />
            )}
          </div>

          <div className="mb-7">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[34px]">
              {success
                ? isResetMode
                  ? "Пароль изменён!"
                  : "Проверьте почту"
                : isResetMode
                  ? "Новый пароль"
                  : "Забыли пароль?"}
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              {success
                ? isResetMode
                  ? "Теперь вы можете войти в аккаунт с новым паролем."
                  : "Если аккаунт с таким адресом существует, инструкции по восстановлению будут отправлены на вашу почту."
                : isResetMode
                  ? "Придумайте новый надёжный пароль для своего аккаунта."
                  : "Не переживайте. Укажите электронную почту, которую использовали при регистрации, и мы поможем восстановить доступ."}
            </p>
          </div>

          {/* Ошибка */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5 text-sm leading-5 text-red-700"
            >
              <span className="mt-0.5 shrink-0 font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          {/* Успешное состояние */}
          {success ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                    <Check size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {isResetMode
                        ? "Всё готово!"
                        : "Запрос обработан"}
                    </p>
                    <p className="mt-1 wrap-break-word text-sm leading-6 text-slate-600">
                      {isResetMode
                        ? "Ваш пароль успешно обновлён."
                        : "Проверьте входящие письма и папку «Спам». Если письмо не пришло, проверьте правильность адреса."}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                to="/login"
                className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-700 to-indigo-600 px-5 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25"
              >
                Перейти ко входу
                <ArrowRight
                  size={19}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          ) : isResetMode ? (
            /* Форма нового пароля */
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Новый пароль
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="new-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Минимум 8 символов"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-12 pr-12 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Скрыть пароль" : "Показать пароль"
                    }
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Используйте не менее 8 символов.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Повторите новый пароль
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Введите пароль ещё раз"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-12 pr-12 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Скрыть пароль"
                        : "Показать пароль"
                    }
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {confirmPassword && (
                  <p
                    className={`mt-2 text-xs ${
                      password === confirmPassword
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {password === confirmPassword
                      ? "Пароли совпадают"
                      : "Пароли пока не совпадают"}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={
                  loading ||
                  password.length < 8 ||
                  password !== confirmPassword
                }
                className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-700 to-indigo-600 px-5 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Сохраняем пароль...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={19} />
                    Сохранить новый пароль
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Форма запроса восстановления */
            <form onSubmit={handleRequestReset} className="space-y-5">
              <div>
                <label
                  htmlFor="reset-email"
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
                    id="reset-email"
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

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="group flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-blue-700 to-indigo-600 px-5 font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Отправляем запрос...
                  </>
                ) : (
                  <>
                    Восстановить пароль
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Нижняя навигация */}
          <div className="mt-8 border-t border-slate-100 pt-5">
            <Link
              to="/login"
              className="mx-auto flex w-fit items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <ArrowLeft size={16} />
              Вернуться ко входу
            </Link>

            <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">
              ZEO Marketplace · Покупай и продавай с удобством
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
