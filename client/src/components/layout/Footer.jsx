import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import { useSiteSettingsStore } from "../../store/siteSettingsStore";
import { useCookieStore } from "../../store/cookieStore";

export default function Footer() {
  const { settings } = useSiteSettingsStore();
  const openCookieModal = useCookieStore((s) => s.openModal);

  const siteName = settings?.siteName || "ZEO";

  const description =
    settings?.description ||
    "Площадка для покупки и продажи товаров, автомобилей, недвижимости и услуг.";

  const address =
    settings?.address || "Минск, Беларусь";

  const phone =
    settings?.phone || "";

  const email =
    settings?.email || "";

  const telegram =
    settings?.telegram || "";

  const logo =
    settings?.logo || "";

  /* ==========================================
     TELEGRAM ССЫЛКА
  ========================================== */

  const telegramUrl = telegram
    ? telegram.startsWith("http")
      ? telegram
      : `https://t.me/${telegram.replace(/^@/, "")}`
    : "";

  return (
    <footer className="mt-12 bg-gray-900 text-gray-300">

      <div className="mx-auto max-w-7xl px-4 py-10">

        <div className="grid gap-8 md:grid-cols-4">

          {/* ==========================================
              О САЙТЕ
          ========================================== */}

          <div>

            {/* ЛОГОТИП */}

            {logo ? (
              <Link
                to="/"
                className="mb-4 inline-flex items-center"
              >
                <img
                  src={logo}
                  alt={siteName}
                  width={358}
  height={202}
  className="block h-12 w-auto max-w-45 object-contain"
  loading="lazy"
  decoding="async"
                />
              </Link>
            ) : (
              <Link
                to="/"
                className="mb-4 inline-block text-xl font-bold text-white hover:text-gray-200"
              >
                {siteName}
              </Link>
            )}

            {/* НАЗВАНИЕ */}

            {/* {logo && (
              <h3 className="mb-3 text-lg font-bold text-white">
                {siteName}
              </h3>
            )} */}

            {/* ОПИСАНИЕ */}

            <p className="text-sm leading-6 text-gray-300">
              {description}
            </p>

          </div>


          {/* ==========================================
              НАВИГАЦИЯ
          ========================================== */}

          <div>

            <h4 className="mb-4 font-semibold text-white">
              Навигация
            </h4>

            <ul className="space-y-2 text-sm">

              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/"
                >
                  Главная
                </Link>
              </li>

              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/favorites"
                >
                  Избранное
                </Link>
              </li>

              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/profile"
                >
                  Профиль
                </Link>
              </li>

              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/create-listing"
                >
                  Подать объявление
                </Link>
              </li>
              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/club"
                >
                  Клуб Zeo
                </Link>
              </li>
              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/trust"
                >
                  Доверие
                </Link>
              </li>
              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/radar"
                >
                  Радар
                </Link>
              </li>
              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/find"
                >
                  Находка
                </Link>
              </li>
              <li>
                <Link
                  className="text-gray-300 transition hover:text-white"
                  to="/price-drop"
                >
                  Ценопад
                </Link>
              </li>
              <li>
              <Link
                to="/sitemap"
                className="text-gray-300 transition hover:text-white"
              >
                Карта сайта
              </Link>
              </li>

            </ul>

          </div>


          {/* ==========================================
              ДОКУМЕНТЫ
          ========================================== */}

          <div>

            <h4 className="mb-4 font-semibold text-white">
              Документы
            </h4>

            <ul className="space-y-2 text-sm">

              <li>
                <Link
                  to="/privacy"
                  className="text-gray-300 transition hover:text-white"
                >
                  Политика обработки данных
                </Link>
              </li>

              <li>
                <Link
                  to="/personal-data"
                  className="text-gray-300 transition hover:text-white"
                >
                  Согласие на обработку данных
                </Link>
              </li>

              <li>
                <Link
                  to="/terms"
                  className="text-gray-300 transition hover:text-white"
                >
                  Пользовательское соглашение
                </Link>
              </li>

              <li>
                <Link
                  to="/offer"
                  className="text-gray-300 transition hover:text-white"
                >
                  Публичная оферта
                </Link>
              </li>

              <li>
                <Link
                  to="/rules"
                  className="text-gray-300 transition hover:text-white"
                >
                  Правила размещения объявлений
                </Link>
              </li>

              <li>
                <Link
                  to="/copyright"
                  className="text-gray-300 transition hover:text-white"
                >
                  Для правообладателей
                </Link>
              </li>
              <li>
  <button
    type="button"
    onClick={openCookieModal}
    className="text-gray-300 transition hover:text-white"
  >
    Настройки cookies
  </button>
</li>

            </ul>

          </div>


          {/* ==========================================
              КОНТАКТЫ
          ========================================== */}

          <div>

            <h4 className="mb-4 font-semibold text-white">
              Контакты
            </h4>

            <ul className="space-y-3 text-sm">

              {/* АДРЕС */}

              {address && (
                <li className="flex items-start gap-2">

                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

                  <span>
                    {address}
                  </span>

                </li>
              )}


              {/* ТЕЛЕФОН */}

              {phone && (
                <li>

                  <a
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 transition hover:text-white"
                  >
                    <Phone className="h-4 w-4 shrink-0" />

                    <span>
                      {phone}
                    </span>

                  </a>

                </li>
              )}


              {/* EMAIL */}

              {email && (
                <li>

                  <a
                    href={`mailto:${email}`}
                    className="flex items-center gap-2 transition hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0" />

                    <span>
                      {email}
                    </span>

                  </a>

                </li>
              )}


              {/* TELEGRAM */}

              {telegram && (
                <li>

                  <a
                    href={telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 transition hover:text-white"
                  >
                    <Send className="h-4 w-4 shrink-0" />

                    <span>
                      {telegram}
                    </span>

                  </a>

                </li>
              )}

            </ul>

          </div>

        </div>


        {/* ==========================================
            НИЖНЯЯ ЧАСТЬ
        ========================================== */}

        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-sm text-gray-400">

          © {new Date().getFullYear()} {siteName}.
          {" "}
          Все права защищены.

        </div>

      </div>

    </footer>
  );
}
