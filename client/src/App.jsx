import { useEffect } from "react";
import AppRouter from "./routes/AppRouter";
import { useSiteSettingsStore } from "./store/siteSettingsStore";
import { useAuthStore } from "./store/authStore";
import { getMe } from "./api/authApi";

export default function App() {
  const settings = useSiteSettingsStore(
    (state) => state.settings
  );

  const fetchSettings = useSiteSettingsStore(
    (state) => state.fetchSettings
  );

  useEffect(() => {
    fetchSettings().catch(() => {});
  }, [fetchSettings]);

  // Обновляем пользователя данными с сервера.
  useEffect(() => {
    const restoreUser = async () => {
      const token = useAuthStore.getState().token;

      if (!token) return;

      try {
        const response = await getMe();

        useAuthStore.getState().setUser(
          response.data,
          token
        );
      } catch (error) {
        console.error(
          "Ошибка восстановления пользователя:",
          error
        );
      }
    };

    restoreUser();
  }, []);

  // Обновляем favicon.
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