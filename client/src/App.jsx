import { useEffect } from "react";
import AppRouter from "./routes/AppRouter";
import { useSiteSettingsStore } from "./store/siteSettingsStore";

export default function App() {
  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const fetchSettings = useSiteSettingsStore(
    (state) => state.fetchSettings
  );

  // Загружаем настройки сайта
  useEffect(() => {
    fetchSettings();

    // Загружаем только один раз
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Меняем favicon
  useEffect(() => {
    if (!settings?.favicon) return;

    let favicon = document.querySelector(
      'link[rel="icon"]'
    );

    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }

    favicon.href = settings.favicon;
  }, [settings?.favicon]);

  return <AppRouter />;
}
