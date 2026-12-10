
import { create } from "zustand";
import { getMe } from "../api/authApi";

const getStoredUser = () => {
  try {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

const getStoredToken = () => {
  try {
    return localStorage.getItem("token") || null;
  } catch {
    return null;
  }
};

let restorePromise = null;

const normalizeUser = (user) => ({
  ...user,
  _id: user._id || user.id,
  isBlocked: Boolean(user.isBlocked),
});

export const useAuthStore = create((set, get) => ({
  user: getStoredUser(),
  token: getStoredToken(),

  // checking | authenticated | unauthenticated | error
  authStatus: getStoredToken()
    ? "checking"
    : "unauthenticated",

  // ===================================================
  // SET USER
  // ===================================================

  setUser: (user, token) => {
    if (!user) return;

    const currentToken = token || getStoredToken();

    if (!currentToken) {
      console.error("Не получен токен авторизации");
      return;
    }

    const normalizedUser = normalizeUser(user);

    try {
      localStorage.setItem(
        "user",
        JSON.stringify(normalizedUser)
      );

      localStorage.setItem("token", currentToken);
    } catch (error) {
      console.error(
        "Не удалось сохранить сессию:",
        error
      );
    }

    set({
      user: normalizedUser,
      token: currentToken,
      authStatus: "authenticated",
    });
  },

  // ===================================================
  // UPDATE USER
  // ===================================================

  updateUser: (updates) => {
    set((state) => {
      if (!state.user) return state;

      const updatedUser = {
        ...state.user,
        ...updates,
      };

      try {
        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      } catch (error) {
        console.error(
          "Не удалось обновить пользователя в хранилище:",
          error
        );
      }

      return {
        user: updatedUser,
      };
    });
  },

  
  // ===================================================
// REFRESH USER FROM SERVER
// ===================================================

refreshUser: async () => {
  const token = getStoredToken();

  if (!token) return false;

  try {
    const response = await getMe();

    // Проверяем, что за время запроса сессия не изменилась
    if (getStoredToken() !== token) return false;

    if (!response?.data) return false;

    get().setUser(response.data, token);

    return true;
  } catch (error) {
    console.error(
      "Ошибка обновления данных пользователя:",
      error.response?.data || error.message
    );

    return false;
  }
},

  // ===================================================
  // RESTORE SESSION
  // ===================================================

  restoreSession: () => {
    if (restorePromise) {
      return restorePromise;
    }

    const task = Promise.resolve().then(async () => {
      const token = getStoredToken();

      if (!token) {
        get().logout();
        return false;
      }

      set({
        token,
        authStatus: "checking",
      });

      try {
        const response = await getMe();

        // Защита от устаревшего запроса.
        if (getStoredToken() !== token) {
          return false;
        }

        if (!response?.data) {
          throw new Error(
            "Сервер не вернул данные пользователя"
          );
        }

        get().setUser(response.data, token);

        return true;
      } catch (error) {
        // Пока выполнялся запрос, могла измениться сессия.
        if (getStoredToken() !== token) {
          return false;
        }

        const status = error.response?.status;
        const code = error.response?.data?.code;

        // Сессия истекла или была отозвана сервером.
        if (
          status === 401 ||
          status === 404 ||
          code === "TOKEN_REVOKED" ||
          code === "TOKEN_EXPIRED"
        ) {
          get().logout();
          return false;
        }

        // Например, сервер временно недоступен.
        // Сохраняем токен, чтобы можно было повторить проверку.
        set({
          authStatus: "error",
        });

        console.error(
          "Ошибка восстановления сессии:",
          error
        );

        return false;
      }
    });

    restorePromise = task.finally(() => {
      restorePromise = null;
    });

    return restorePromise;
  },

  // ===================================================
  // LOGOUT
  // ===================================================

  logout: () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } catch (error) {
      console.error(
        "Не удалось очистить данные сессии:",
        error
      );
    }

    set({
      user: null,
      token: null,
      authStatus: "unauthenticated",
    });
  },
}));
