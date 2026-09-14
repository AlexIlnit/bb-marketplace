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
} from "lucide-react";

import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { useAuthStore } from "../../store/authStore";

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
    phone: "",
    telegram: "",
    email: "",
    logo: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  // ===============================
  // ЗАГРУЗКА НАСТРОЕК
  // ===============================

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // ===============================
  // ЗАПОЛНЯЕМ ФОРМУ
  // ===============================

  useEffect(() => {
    if (!settings) return;

    setForm({
      siteName: settings.siteName || "",
      address: settings.address || "",
      phone: settings.phone || "",
      telegram: settings.telegram || "",
      email: settings.email || "",
      logo: settings.logo || "",
      description: settings.description || "",
    });
  }, [settings]);

  // ===============================
  // ИЗМЕНЕНИЕ ПОЛЕЙ
  // ===============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ===============================
  // СОХРАНЕНИЕ
  // ===============================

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

  // ===============================
  // ЗАГРУЗКА
  // ===============================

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

      {/* ===============================
          ЗАГОЛОВОК
      =============================== */}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
          Настройки сайта
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Основная информация, которая используется
          по всему сайту BB.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* ===============================
            ОСНОВНАЯ ИНФОРМАЦИЯ
        =============================== */}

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

            {/* Название */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Название сайта
              </label>

              <input
                type="text"
                name="siteName"
                value={form.siteName}
                onChange={handleChange}
                placeholder="BB"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

            {/* Описание */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Описание сайта
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Доска объявлений BB"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

          </div>
        </section>


        {/* ===============================
            КОНТАКТЫ
        =============================== */}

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

            {/* Адрес */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <MapPin className="h-4 w-4" />
                Адрес
              </label>

              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="г. Минск, ул. ..."
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* Телефон */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Phone className="h-4 w-4" />
                Телефон
              </label>

              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+375 (29) 123-45-67"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* Telegram */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Send className="h-4 w-4" />
                Telegram
              </label>

              <input
                type="text"
                name="telegram"
                value={form.telegram}
                onChange={handleChange}
                placeholder="@bb_by"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>


            {/* Email */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Mail className="h-4 w-4" />
                Email
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="info@bb.by"
                className="h-12 w-full rounded-xl border border-gray-300 px-4 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
              />
            </div>

          </div>
        </section>


        {/* ===============================
            ЛОГОТИП
        =============================== */}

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
                className="max-h-20 max-w-[240px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

        </section>


        {/* ===============================
            СОХРАНЕНИЕ
        =============================== */}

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
