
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
} from "lucide-react";
import { useState } from "react";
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
}) {
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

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

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !savingProfile) {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Шапка */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Настройки профиля
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Управление личными данными и безопасностью
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={savingProfile}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5 sm:p-6">
            {/* Аватар */}
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <img
                src={user?.avatar || "/default-avatar.png"}
                alt="Аватар"
                onError={(event) => {
                  event.currentTarget.src = "/default-avatar.png";
                }}
                className="h-16 w-16 rounded-full border-2 border-white object-cover shadow-sm"
              />

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">
                  {user?.name || "Пользователь"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Фотография вашего профиля
                </p>

                <button
                  type="button"
                  onClick={onAvatarClick}
                  className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                >
                  <Camera size={15} />
                  Изменить фото
                </button>
              </div>
            </div>

            {/* Основная информация */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={18} className="text-blue-600" />
                <h3 className="font-bold text-slate-900">
                  Личная информация
                </h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Имя
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={profileForm.name || ""}
                      onChange={(event) =>
                        updateField("name", event.target.value)
                      }
                      required
                      maxLength={60}
                      placeholder="Ваше имя"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Электронная почта
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      value={user?.email || ""}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Электронная почта не изменяется в этом разделе.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Номер телефона
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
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
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Безопасность */}
            <section className="border-t border-slate-100 pt-5">
              <div className="mb-4 flex items-center gap-2">
                <ShieldCheck size={18} className="text-blue-600" />
                <h3 className="font-bold text-slate-900">
                  Изменение пароля
                </h3>
              </div>

              <p className="mb-4 text-xs leading-5 text-slate-500">
                Если не хотите менять пароль, оставьте поля пустыми.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Текущий пароль
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={showOldPassword ? "text" : "password"}
                      value={profileForm.oldPassword || ""}
                      onChange={(event) =>
                        updateField("oldPassword", event.target.value)
                      }
                      autoComplete="current-password"
                      placeholder="Введите текущий пароль"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-11 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowOldPassword((previous) => !previous)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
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

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Новый пароль
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={profileForm.newPassword || ""}
                      onChange={(event) =>
                        updateField("newPassword", event.target.value)
                      }
                      autoComplete="new-password"
                      placeholder="Введите новый пароль"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-11 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowNewPassword((previous) => !previous)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Показать или скрыть пароль"
                    >
                      {showNewPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {profileForm.newPassword && (
                    <div className="mt-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          Надёжность пароля
                        </span>

                        <span
                          className={`text-xs font-semibold ${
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
                            className={`h-1.5 flex-1 rounded-full ${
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

                      <p className="mt-2 text-xs leading-5 text-slate-400">
                        Используйте не менее 8 символов, заглавные и строчные
                        буквы, цифры и специальные символы.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {profileError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {profileError}
              </div>
            )}
          </div>

          {/* Нижняя панель */}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={savingProfile}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Отмена
            </button>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {savingProfile ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
