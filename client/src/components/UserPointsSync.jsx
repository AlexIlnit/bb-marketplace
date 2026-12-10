
import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";

export default function UserPointsSync() {
  useEffect(() => {
    const refresh = () => {
      const state = useAuthStore.getState();

      if (
        state.token &&
        state.authStatus === "authenticated"
      ) {
        state.refreshUser();
      }
    };

    // Обновляем при возвращении пользователя на вкладку
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };

    window.addEventListener("focus", refresh);
    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    // Периодическая синхронизация
    const interval = setInterval(refresh, 30000);

    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
      clearInterval(interval);
    };
  }, []);

  return null;
}
