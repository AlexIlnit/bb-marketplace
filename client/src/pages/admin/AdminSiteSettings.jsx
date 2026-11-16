import { useEffect, useState } from "react";
import {
  Save,
  Globe,
  MapPin,
  Phone,
  Send,
  Mail,
  Image,
  FileText,
  Code2,
} from "lucide-react";

import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { useAuthStore } from "../../store/authStore";

/* =========================================================
   ПОДСКАЗКА С КОДОМ
========================================================= */

const FieldHint = ({ code, description }) => {
  return (
    <div className="group relative">
      <Code2 className="h-4 w-4 cursor-help text-gray-400 transition group-hover:text-gray-700" />

      <div
        className="
          pointer-events-none
          absolute
          bottom-full
          left-0
          z-50
          mb-2
          w-80
          rounded-xl
          border
          border-gray-200
          bg-gray-900
          p-4
          text-white
          opacity-0
          shadow-xl
          transition-all
          duration-200
          group-hover:pointer-events-auto
          group-hover:opacity-100
        "
      >
        <div className="mb-2 text-xs font-medium text-gray-400">
          Код для вставки
        </div>

        <div className="rounded-lg bg-black/40 px-3 py-2">
          <code className="break-all text-sm text-green-300">
            {code}
          </code>
        </div>

        {description && (
          <p className="mt-2 text-xs leading-5 text-gray-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   ОСНОВНОЙ КОМПОНЕНТ
========================================================= */

const AdminSiteSettings = () => {
  const {
    settings,
    loading,
    saving,
    fetchSettings,
    saveSettings,
  } = useSiteSettingsStore();

  const { token } = useAuthStore();

  const [form, setForm] = useState({
    siteName: "",
    address: "",
    domain: "",
    favicon: "",
    phone: "",
    telegram: "",
    email: "",
    logo: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  /* =========================================================
     ЗАГРУЗКА НАСТРОЕК
  ========================================================= */

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  /* =========================================================
     ЗАПОЛНЯЕМ ФОРМУ
  ========================================================= */

  useEffect(() => {
    if (!settings) return;

    setForm({
      siteName: settings.siteName || "",
      domain: settings.domain || "",
      favicon: settings.favicon || "",
      address: settings.address || "",
      phone: settings.phone || "",
      telegram: settings.telegram || "",
      email: settings.email || "",
      logo: settings.logo || "",
      description: settings.description || "",
    });
  }, [settings]);

  /* =========================================================
     ИЗМЕНЕНИЕ ПОЛЕЙ
  ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* =========================================================
     СОХРАНЕНИЕ
  ========================================================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setMessage("");

      await saveSettings(form, token);

      setMessage("Настройки успешно сохранены");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Ошибка сохранения настроек:", error);

      setMessage(
        error?.response?.data?.message ||
          "Ошибка сохранения настроек"
      );
    }
  };

  /* =========================================================
     ЗАГРУЗКА
  ========================================================= */

  if (loading && !settings) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm">
          Загрузка настроек...
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">

      {/* =====================================================
          ЗАГОЛОВОК
      ===================================================== */}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Настройки сайта
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Основная информация, которая используется
          по всему сайту ZEO.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* =====================================================
            ОСНОВНАЯ ИНФОРМАЦИЯ
        ===================================================== */}

        <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

          <div className="mb-6 flex items-center gap-3">
            <Globe className="h-6 w-6 text-gray-700" />

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Основная информация
              </h2>

              <p className="text-sm text-gray-500">
                Название и описание сайта
              </p>
            </div>
          </div>

          <div className="space-y-5">

            {/* =================================================
                НАЗВАНИЕ
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Название сайта
                </label>

                <FieldHint
                  code="settings.siteName"
                  description="Используй этот код в Header, Footer, title страницы или любом другом компоненте."
                />
              </div>

              <input
                type="text"
                name="siteName"
                value={form.siteName}
                onChange={handleChange}
                placeholder="ZEO"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

            {/* =================================================
                ОПИСАНИЕ
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">
                  Описание сайта
                </label>

                <FieldHint
                  code="settings.description"
                  description="Описание можно использовать в Footer, SEO meta description и информационных блоках."
                />
              </div>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Доска объявлений ZEO"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

          </div>
        </section>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
  <div className="mb-5">
    <h2 className="text-lg font-semibold text-gray-900">
      Домен и favicon
    </h2>

    <p className="mt-1 text-sm text-gray-500">
      Основной домен сайта и иконка, отображаемая во вкладке браузера.
    </p>
  </div>

  <div className="space-y-5">

    {/* ДОМЕН */}
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        Домен сайта
      </label>

      <input
        type="text"
        name="domain"
        value={form.domain}
        onChange={handleChange}
        placeholder="https://zeo.by"
        className="h-11 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p className="mt-1.5 text-xs text-gray-500">
        Например: https://zeo.by
      </p>
    </div>

    {/* FAVICON */}
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        Favicon
      </label>

      <input
        type="text"
        name="favicon"
        value={form.favicon}
        onChange={handleChange}
        placeholder="https://example.com/favicon.ico"
        className="h-11 w-full rounded-xl border border-gray-300 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p className="mt-1.5 text-xs text-gray-500">
        Укажи прямую ссылку на favicon (.ico, .png, .svg).
      </p>

      {form.favicon && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
          <img
            src={form.favicon}
            alt="Favicon"
            className="h-10 w-10 rounded-lg object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          <div>
            <div className="text-sm font-medium text-gray-700">
              Предпросмотр favicon
            </div>

            <div className="max-w-125 truncate text-xs text-gray-500">
              {form.favicon}
            </div>
          </div>
        </div>
      )}
    </div>

  </div>
</div>


        {/* =====================================================
            КОНТАКТЫ
        ===================================================== */}

        <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Контактная информация
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Эти данные будут использоваться
              в Header, Footer и на страницах сайта.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            {/* =================================================
                АДРЕС
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <MapPin className="h-4 w-4" />
                  Адрес
                </label>

                <FieldHint
                  code="settings.address"
                  description="Адрес сайта. Например: г. Минск, ул. Примерная, 10."
                />
              </div>

              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="г. Минск, ул. ..."
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* =================================================
                ТЕЛЕФОН
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Phone className="h-4 w-4" />
                  Телефон
                </label>

                <FieldHint
                  code="settings.phone"
                  description="Телефон можно вывести в Header, Footer или сделать кликабельным через tel:."
                />
              </div>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+375 (29) 123-45-67"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* =================================================
                TELEGRAM
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Send className="h-4 w-4" />
                  Telegram
                </label>

                <FieldHint
                  code="settings.telegram"
                  description="Telegram пользователя или ссылка на Telegram. Можно вывести в Footer или Header."
                />
              </div>

              <input
                type="text"
                name="telegram"
                value={form.telegram}
                onChange={handleChange}
                placeholder="@zeo_by"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* =================================================
                EMAIL
            ================================================= */}

            <div>
              <div className="mb-2 flex items-center gap-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Mail className="h-4 w-4" />
                  Email
                </label>

                <FieldHint
                  code="settings.email"
                  description="Email сайта. Можно использовать для mailto: ссылок и отображения контактной информации."
                />
              </div>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="info@zeo.by"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

          </div>
        </section>


        {/* =====================================================
            ЛОГОТИП
        ===================================================== */}

        <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">

          <div className="mb-6 flex items-center gap-3">
            <Image className="h-6 w-6 text-gray-700" />

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Логотип
              </h2>

              <p className="text-sm text-gray-500">
                URL изображения логотипа
              </p>
            </div>

            <FieldHint
              code="settings.logo"
              description="URL изображения логотипа. Например, ссылка на изображение Cloudinary."
            />
          </div>

          <input
            type="text"
            name="logo"
            value={form.logo}
            onChange={handleChange}
            placeholder="https://..."
            className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
          />

          {/* Предпросмотр */}

          {form.logo && (
            <div className="mt-5 rounded-2xl border border-gray-200 bg-gray-50 p-5">

              <p className="mb-3 text-sm font-medium text-gray-700">
                Предпросмотр
              </p>

              <img
                src={form.logo}
                alt="Логотип сайта"
                className="max-h-20 max-w-60 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

            </div>
          )}

        </section>


        {/* =====================================================
            СОХРАНЕНИЕ
        ===================================================== */}

        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-gray-900 p-5 sm:flex-row sm:items-center">

          <div className="flex items-center gap-3 text-white">

            <FileText className="h-5 w-5" />

            <div>

              <p className="font-medium">
                Изменения применятся ко всему сайту
              </p>

              {message && (
                <p className="mt-1 text-sm text-gray-300">
                  {message}
                </p>
              )}

            </div>

          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-gray-900 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />

            {saving
              ? "Сохранение..."
              : "Сохранить"}
          </button>

        </div>

      </form>
    </div>
  );
};

export default AdminSiteSettings;
