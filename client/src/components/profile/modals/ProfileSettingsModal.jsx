
import {
  X,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  ShieldCheck,
  Camera,
  Save,
  Eye,
  EyeOff,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  Settings2,
} from "lucide-react";

import { useEffect, useState } from "react";
import { formatPhone } from "../../../utils/profile/formatPhone";
import { checkPasswordStrength } from "../../../utils/profile/checkPasswordStrength";

export default function ProfileSettingsModal({
  open,
  user,
  profileForm,
  setProfileForm,
  profileError,
  savingProfile,
  onClose,
  onAvatarClick,
  onSubmit,
  withdrawingConsent,
  onWithdrawConsent,
  onRestoreConsent,
}) {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowOldPassword(false);
      setShowNewPassword(false);
      setShowWithdrawConfirm(false);
    }
  }, [open]);

  if (!open) return null;

  const passwordStrength = checkPasswordStrength(
    profileForm.newPassword || ""
  );

  const updateField = (field, value) => {
    setProfileForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const inputClass =
    "w-full h-12 rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  const sectionTitle =
    "text-sm font-bold text-slate-900";

  const iconClass =
    "absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400";

  const primaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 hover:shadow-md hover:shadow-blue-600/20 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

  const secondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] disabled:opacity-50";

  const hasConsent = Boolean(user?.acceptedTerms);

  const consentDate = (date) =>
    date ? new Date(date).toLocaleString("ru-RU") : "Не указана";

  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !savingProfile &&
          !withdrawingConsent
        ) {
          onClose();
        }
      }}
    >
      <div className="my-auto flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl shadow-slate-950/20 sm:rounded-3xl">

        
        
{/* ШАПКА */}
<div className="
  flex items-center justify-between
  gap-3 px-5 py-3
  bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800
  text-white shrink-0
">
  <div className="min-w-0">
    <h2 className="text-base font-extrabold tracking-tight">
      Настройки профиля
    </h2>

    <p className="mt-0.5 text-[11px] text-slate-300">
      Личные данные и безопасность аккаунта
    </p>
  </div>

  <button
    type="button"
    onClick={onClose}
    disabled={savingProfile || withdrawingConsent}
    className="
      flex h-9 w-9 shrink-0 items-center justify-center
      rounded-xl text-slate-300
      transition hover:bg-white/10 hover:text-white
      disabled:opacity-40
    "
    aria-label="Закрыть"
  >
    <X size={19} />
  </button>
</div>


        <form
          onSubmit={onSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto p-5 sm:p-7">

            {/* Аватар */}
            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-blue-50/60 p-4 sm:p-5">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={user?.avatar || "/default-avatar.png"}
                    alt="Аватар"
                    onError={(event) => {
                      event.currentTarget.src = "/default-avatar.png";
                    }}
                    className="h-17 w-17 rounded-2xl border-2 border-white object-cover shadow-md"
                  />

                  <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white">
                    <Camera size={11} />
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">
                    {user?.name || "Пользователь"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Фотография вашего профиля
                  </p>

                  <button
                    type="button"
                    onClick={onAvatarClick}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 transition hover:text-blue-800"
                  >
                    Изменить фотографию
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* Личная информация */}
            <section>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <UserRound size={18} />
                </div>

                <div>
                  <h3 className={sectionTitle}>
                    Личная информация
                  </h3>
                  <p className="text-xs text-slate-400">
                    Основные данные вашего аккаунта
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Имя */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Имя
                  </label>

                  <div className="relative">
                    <UserRound size={17} className={iconClass} />

                    <input
                      type="text"
                      value={profileForm.name || ""}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      required
                      maxLength={60}
                      placeholder="Ваше имя"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Электронная почта
                  </label>

                  <div className="relative">
                    <Mail size={17} className={iconClass} />

                    <input
                      type="email"
                      value={user?.email || ""}
                      readOnly
                      className="h-12 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-500 outline-none"
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Электронная почта не изменяется в этом разделе.
                  </p>
                </div>

                {/* Телефон */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Номер телефона
                  </label>

                  <div className="relative">
                    <Phone size={17} className={iconClass} />

                    <input
                      type="tel"
                      value={profileForm.phone || ""}
                      onChange={(event) =>
                        updateField(
                          "phone",
                          formatPhone(event.target.value)
                        )
                      }
                      placeholder="+375 (XX) XXX-XX-XX"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Безопасность */}
            <section className="border-t border-slate-100 pt-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <h3 className={sectionTitle}>
                    Безопасность аккаунта
                  </h3>
                  <p className="text-xs text-slate-400">
                    Изменение пароля и защита доступа
                  </p>
                </div>
              </div>

              <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-3">
                <p className="text-xs leading-5 text-blue-800">
                  Если вы не хотите менять пароль, оставьте оба поля пустыми.
                </p>
              </div>

              <div className="space-y-4">
                {/* Старый пароль */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Текущий пароль
                  </label>

                  <div className="relative">
                    <LockKeyhole size={17} className={iconClass} />

                    <input
                      type={showOldPassword ? "text" : "password"}
                      value={profileForm.oldPassword || ""}
                      onChange={(event) =>
                        updateField("oldPassword", event.target.value)
                      }
                      autoComplete="current-password"
                      placeholder="Введите текущий пароль"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowOldPassword((previous) => !previous)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                      aria-label="Показать или скрыть пароль"
                    >
                      {showOldPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Новый пароль */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Новый пароль
                  </label>

                  <div className="relative">
                    <LockKeyhole size={17} className={iconClass} />

                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={profileForm.newPassword || ""}
                      onChange={(event) =>
                        updateField("newPassword", event.target.value)
                      }
                      autoComplete="new-password"
                      placeholder="Введите новый пароль"
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowNewPassword((previous) => !previous)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                      aria-label="Показать или скрыть пароль"
                    >
                      {showNewPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {!!profileForm.newPassword && (
                    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                          Надёжность пароля
                        </span>

                        <span
                          className={`text-xs font-bold ${
                            passwordStrength.score <= 2
                              ? "text-red-600"
                              : passwordStrength.score <= 4
                                ? "text-amber-600"
                                : "text-emerald-600"
                          }`}
                        >
                          {passwordStrength.text}
                        </span>
                      </div>

                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((item) => (
                          <div
                            key={item}
                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                              item <= passwordStrength.score
                                ? passwordStrength.score <= 2
                                  ? "bg-red-500"
                                  : passwordStrength.score <= 4
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-2 text-[11px] leading-5 text-slate-400">
                        Используйте не менее 8 символов, заглавные и строчные
                        буквы, цифры и специальные символы.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Персональные данные */}
            <section className="border-t border-slate-100 pt-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <ShieldCheck size={18} />
                </div>

                <div>
                  <h3 className={sectionTitle}>
                    Персональные данные
                  </h3>
                  <p className="text-xs text-slate-400">
                    Управление согласием на обработку данных
                  </p>
                </div>
              </div>

              {/* Согласие предоставлено */}
              {hasConsent ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2 size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          Согласие предоставлено
                        </p>

                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                          АКТУАЛЬНО
                        </span>
                      </div>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Ваше согласие на обработку персональных данных действует.
                      </p>

                      <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-400">
                            Дата предоставления
                          </span>
                          <strong className="text-right text-slate-700">
                            {consentDate(user?.acceptedTermsDate)}
                          </strong>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-400">
                            Версия согласия
                          </span>
                          <strong className="text-slate-700">
                            {user?.acceptedTermsVersion || "1.0"}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {!showWithdrawConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowWithdrawConfirm(true)}
                      disabled={savingProfile || withdrawingConsent}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <ShieldAlert size={15} />
                      Отозвать согласие
                    </button>
                  ) : (
                    <div className="mt-4 rounded-xl border border-red-100 bg-red-50/50 p-3.5">
                      <p className="text-sm font-bold text-slate-900">
                        Подтвердите отзыв согласия
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Дата отзыва будет сохранена. Это не означает автоматического удаления аккаунта.
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onWithdrawConsent}
                          disabled={withdrawingConsent}
                          className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                          {withdrawingConsent ? "Обработка..." : "Подтвердить отзыв"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowWithdrawConfirm(false)}
                          disabled={withdrawingConsent}
                          className={secondaryButton}
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <ShieldAlert size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900">
                        Согласие не предоставлено
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Обработка согласия может быть восстановлена повторным подтверждением.
                      </p>

                      {user?.consentWithdrawnAt && (
                        <p className="mt-2 text-xs text-slate-500">
                          Дата отзыва:{" "}
                          <strong className="text-slate-700">
                            {consentDate(user.consentWithdrawnAt)}
                          </strong>
                        </p>
                      )}
                    </div>
                  </div>

                  {!showWithdrawConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowWithdrawConfirm(true)}
                      disabled={savingProfile || withdrawingConsent}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                    >
                      <RotateCcw size={14} />
                      Дать согласие повторно
                    </button>
                  ) : (
                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                      <p className="text-sm font-bold text-slate-900">
                        Подтвердите согласие
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Подтверждая действие, вы выражаете согласие на обработку персональных данных в соответствии с действующей политикой конфиденциальности ZEO.
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={onRestoreConsent}
                          disabled={withdrawingConsent}
                          className={primaryButton}
                        >
                          {withdrawingConsent ? "Обработка..." : "Подтвердить согласие"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowWithdrawConfirm(false)}
                          disabled={withdrawingConsent}
                          className={secondaryButton}
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Ошибка */}
            {profileError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <ShieldAlert size={17} className="mt-0.5 shrink-0" />
                <p>{profileError}</p>
              </div>
            )}
          </div>

         
{/* ПОДВАЛ */}
<div className="p-4 border-t border-gray-100 shrink-0 bg-white">
  <div className="flex flex-col-reverse gap-2 sm:flex-row">
    <button
      type="button"
      onClick={onClose}
      disabled={savingProfile || withdrawingConsent}
      className="
        flex-1 py-3 rounded-xl
        border border-gray-200 bg-white
        text-gray-600 text-sm font-semibold
        transition hover:bg-gray-50
        disabled:opacity-50
      "
    >
      Отмена
    </button>

    <button
      type="submit"
      disabled={savingProfile || withdrawingConsent}
      className="
        flex-1 inline-flex items-center justify-center gap-2
        py-3 rounded-xl
        bg-linear-to-br from-[#101d3b] via-blue-950 to-blue-800
        text-white text-sm font-semibold
        transition hover:brightness-110
        disabled:cursor-not-allowed disabled:opacity-50
      "
    >
      <Save size={16} />
      {savingProfile ? "Сохранение..." : "Сохранить изменения"}
    </button>
  </div>
</div>

        </form>
      </div>
    </div>
  );
}
