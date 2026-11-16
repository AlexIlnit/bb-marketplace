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

 // Обновляем favicon сайта.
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

  return <AppRouter />;
}