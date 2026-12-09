
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Передача JWT каждому запросу.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Защита от повторного вызова logout.
let logoutPromise = null;

// Централизованная обработка недействительной сессии.
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (!originalRequest || status !== 401) {
      return Promise.reject(error);
    }

    const url = originalRequest.url || "";

    // Авторизационные запросы обрабатываются непосредственно
    // соответствующими страницами и методами.
    const isAuthEndpoint =
      /\/auth\/(login|register|verify-login-code|forgot-password|reset-password|resend-login-code|verify\/)/.test(
        url
      );

    // Восстановление сессии обрабатывает authStore.restoreSession.
    const isMeEndpoint = /\/auth\/me\/?$/.test(url);

    const isInvalidSession =
      code === "TOKEN_REVOKED" ||
      code === "TOKEN_EXPIRED";

    // Не завершаем сессию из-за произвольного 401.
    if (
      isInvalidSession &&
      !isAuthEndpoint &&
      !isMeEndpoint
    ) {
      const currentToken = localStorage.getItem("token");
      const requestToken =
        originalRequest.headers?.Authorization?.replace(
          /^Bearer\s+/i,
          ""
        );

      // Не выходим из нового аккаунта из-за ответа
      // на запрос, отправленный со старым токеном.
      if (
        currentToken &&
        requestToken &&
        currentToken === requestToken
      ) {
        if (!logoutPromise) {
          logoutPromise = import("../store/authStore")
            .then(({ useAuthStore }) => {
              useAuthStore.getState().logout();
            })
            .catch((importError) => {
              console.error(
                "Не удалось очистить недействительную сессию:",
                importError
              );
            })
            .finally(() => {
              logoutPromise = null;
            });
        }

        await logoutPromise;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
