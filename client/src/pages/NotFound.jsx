import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  Search,
  ArrowLeft,
  PackageOpen,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import MainLayout from "../layouts/MainLayout";
import { useEffect } from "react";
import { useSiteSettingsStore } from "../store/siteSettingsStore";

export default function NotFound() {
  const navigate = useNavigate();

  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const fetchSettings = useSiteSettingsStore(
    (state) => state.fetchSettings
  );

  useEffect(() => {
    if (!settings) {
      fetchSettings().catch(() => {});
    }
  }, [settings, fetchSettings]);

  const siteName =
    settings?.siteName?.trim() || "ZEO";

  const handleListingsClick = () => {
    navigate("/");

    setTimeout(() => {
      const section =
        document.getElementById("fresh-listings");

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 150);
  };

  return (
    <MainLayout>
      <Helmet>
        <title>
          Страница не найдена | {siteName}
        </title>

        <meta
          name="description"
          content={`Запрашиваемая страница не найдена. Вернитесь на главную страницу ${siteName} или перейдите к объявлениям.`}
        />

        <meta
          name="robots"
          content="noindex, nofollow"
        />
      </Helmet>

      <div className="min-h-[calc(100vh-160px)] bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-3xl">

          {/* =====================================
              404
          ===================================== */}
          <div className="relative text-center">
            <div className="absolute inset-x-0 top-1/2 h-px bg-gray-200" />

            <div className="relative inline-flex items-center justify-center">
              <div className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-blue-100 blur-3xl opacity-60" />

              <div className="relative">
                <div className="text-[120px] sm:text-[170px] md:text-[200px] leading-none font-black tracking-tighter text-gray-900">
                  404
                </div>

                <div className="absolute -right-3 sm:-right-6 bottom-3 sm:bottom-6 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xl rotate-6">
                  <PackageOpen
                    size={34}
                    strokeWidth={1.8}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* =====================================
              ОСНОВНАЯ КАРТОЧКА
          ===================================== */}
          <div className="mt-4 sm:mt-8 bg-white border border-gray-200 rounded-3xl shadow-sm p-6 sm:p-10 text-center">

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />

              {siteName}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              Такой страницы нет
            </h1>

            <p className="mt-4 max-w-xl mx-auto text-gray-500 text-base sm:text-lg leading-7">
              Возможно, объявление было удалено,
              ссылка устарела или вы случайно
              открыли несуществующую страницу.
            </p>

            {/* =====================================
                КНОПКИ
            ===================================== */}
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">

              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold transition shadow-sm hover:shadow-md"
              >
                <Home size={19} />

                На главную
              </Link>

              <button
                type="button"
                onClick={handleListingsClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 font-semibold transition"
              >
                <Search size={19} />

                К объявлениям
              </button>
            </div>

            {/* =====================================
                НАЗАД
            ===================================== */}
            <button
              type="button"
              onClick={() => window.history.back()}
              className="mt-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition"
            >
              <ArrowLeft size={16} />

              Вернуться назад
            </button>
          </div>

          {/* =====================================
              БЫСТРЫЕ ССЫЛКИ
          ===================================== */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">

            {/* Главная */}
            <Link
              to="/"
              className="group bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 hover:shadow-sm transition"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Home size={20} />
              </div>

              <div className="font-semibold text-gray-900">
                Главная
              </div>

              <div className="text-sm text-gray-500 mt-1">
                Вернуться на главную
              </div>
            </Link>

            {/* Объявления */}
            <button
              type="button"
              onClick={handleListingsClick}
              className="group w-full text-left bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 hover:shadow-sm transition"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                <Search size={20} />
              </div>

              <div className="font-semibold text-gray-900">
                Объявления
              </div>

              <div className="text-sm text-gray-500 mt-1">
                Найти нужный товар
              </div>
            </button>

            {/* Подать объявление */}
            <Link
              to="/create-listing"
              className="group bg-white border border-gray-200 rounded-2xl p-4 hover:border-blue-300 hover:shadow-sm transition"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3">
                <PackageOpen size={20} />
              </div>

              <div className="font-semibold text-gray-900">
                Подать объявление
              </div>

              <div className="text-sm text-gray-500 mt-1">
                Разместить свой товар
              </div>
            </Link>
          </div>

          {/* =====================================
              FOOTER
          ===================================== */}
          <p className="text-center text-xs text-gray-400 mt-6">
            {siteName} — доска объявлений
          </p>
        </div>
      </div>
    </MainLayout>
  );
}