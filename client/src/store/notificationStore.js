
import { create } from "zustand";
import api from "../api/axios";

export const useNotificationStore = create((set) => ({
  notifications: [],
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null });

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        set({
          notifications: [],
          loading: false,
          error: "Необходимо войти в аккаунт",
        });
        return;
      }

      // const res = await api.get("/notifications", {
      //   headers: {
      //     Authorization: `Bearer ${token}`,
      //   },
      // });

      const res = await api.get("/notifications", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

      // Сервер может возвращать массив напрямую
      // или объект с массивом notifications.
      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.notifications)
          ? res.data.notifications
          : null;

      if (!data) {
        console.error(
          "Неожиданный ответ /notifications:",
          res.data
        );

        set({
          notifications: [],
          loading: false,
          error: "Сервер вернул данные в неизвестном формате",
        });
        return;
      }

      set({
        notifications: data,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error(
        "Ошибка загрузки уведомлений:",
        err.response?.status,
        err.response?.data || err.message
      );

      set({
        loading: false,
        error:
          err.response?.data?.message ||
          "Не удалось загрузить уведомления",
      });
    }
  },

  markAsRead: async (id) => {
    try {
      const token = localStorage.getItem("token");

      await api.patch(
        `/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      set((state) => ({
        notifications: state.notifications.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        ),
      }));
    } catch (err) {
      console.error(
        "Ошибка отметки уведомления:",
        err.response?.data || err.message
      );
    }
  },

  markAllAsRead: async () => {
    try {
      const token = localStorage.getItem("token");

      await api.patch(
        "/notifications/read-all",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      set((state) => ({
        notifications: state.notifications.map((n) => ({
          ...n,
          isRead: true,
        })),
      }));
    } catch (err) {
      console.error(
        "Ошибка отметки всех уведомлений:",
        err.response?.data || err.message
      );
    }
  },
}));
