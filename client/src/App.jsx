
import { useEffect } from "react";

import AppRouter from "./routes/AppRouter";

import { useSiteSettingsStore } from "./store/siteSettingsStore";
import { useAuthStore } from "./store/authStore";
import { useCookieStore } from "./store/cookieStore";

import Metrika from "./components/analytics/Metrika";

export default function App() {
  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const fetchSettings = useSiteSettingsStore(
    (state) => state.fetchSettings
  );

  const loadCookies = useCookieStore(
    (state) => state.load
  );

  const restoreSession = useAuthStore(
    (state) => state.restoreSession
  );

  // Загружаем настройки сайта.
  useEffect(() => {
    fetchSettings().catch((error) => {
      console.error("Ошибка загрузки настроек:", error);
    });
  }, [fetchSettings]);

  // Загружаем согласие на cookies.
  useEffect(() => {
    loadCookies();
  }, [loadCookies]);

  // Восстанавливаем авторизацию.
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // Обновляем favicon.
  useEffect(() => {
    if (!settings?.favicon) return;

    const faviconUrl = `${settings.favicon}${
      settings.favicon.includes("?") ? "&" : "?"
    }v=${Date.now()}`;

    const updateLink = (rel, type = "") => {
      let link = document.querySelector(
        `link[rel="${rel}"]`
      );

      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.appendChild(link);
      }

      if (type) link.type = type;

      link.href = faviconUrl;
    };

    updateLink("icon", "image/x-icon");
    updateLink("shortcut icon", "image/x-icon");
  }, [settings?.favicon]);

  return (
    <>
      <Metrika />
      <AppRouter />
    </>
  );
}
