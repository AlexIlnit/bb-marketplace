
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useCookieStore } from "../../store/cookieStore";

const METRIKA_ID = 114949467;

export default function Metrika() {
  const location = useLocation();

  const analytics = useCookieStore(
    (state) => state.settings.analytics
  );

  const initialized = useRef(false);
  const lastTrackedUrl = useRef("");

  // Инициализация и отключение Метрики.
  useEffect(() => {
    // Пользователь не разрешил аналитику.
    if (!analytics) {
      if (initialized.current) {
        window.ym?.(METRIKA_ID, "destruct");

        initialized.current = false;
        lastTrackedUrl.current = "";
      }

      return;
    }

    // Не инициализируем повторно.
    if (initialized.current) return;

    // Подготавливаем Ecommerce.
    window.dataLayer = window.dataLayer || [];

    // Создаём функцию Метрики, если её ещё нет.
    if (typeof window.ym !== "function") {
      (function (m, e, t, r, i, k, a) {
        m[i] = m[i] || function () {
          (m[i].a = m[i].a || []).push(arguments);
        };

        m[i].l = 1 * new Date();

        k = e.createElement(t);
        a = e.getElementsByTagName(t)[0];

        k.async = 1;
        k.src = r;

        a.parentNode.insertBefore(k, a);

      })(
        window,
        document,
        "script",
        `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`,
        "ym"
      );
    }

    const currentUrl = window.location.href;

    // Запускаем счётчик.
    window.ym(METRIKA_ID, "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: currentUrl,
      accurateTrackBounce: true,
      trackLinks: true,
    });

    initialized.current = true;
    lastTrackedUrl.current = currentUrl;

  }, [analytics]);

  // Отслеживание переходов React Router.
  useEffect(() => {
    if (!analytics || !initialized.current) return;

    if (typeof window.ym !== "function") return;

    const url =
      window.location.origin +
      location.pathname +
      location.search;

    // Не отправляем повторный просмотр.
    if (lastTrackedUrl.current === url) return;

    lastTrackedUrl.current = url;

    window.ym(METRIKA_ID, "hit", url, {
      title: document.title,
    });

  }, [
    analytics,
    location.pathname,
    location.search,
  ]);

  return null;
}
