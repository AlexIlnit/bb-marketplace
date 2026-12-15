
import { create } from "zustand";
import api from "../api/axios";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  loading: false,
  error: null,

  // =====================================================
  // ЗАГРУЗКА УВЕДОМЛЕНИЙ
  // =====================================================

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

      const res = await api.get("/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.notifications)
          ? res.data.notifications
          : null;

      if (!data) {
        throw new Error("Сервер вернул неизвестный формат уведомлений");
      }

      set({
        notifications: data,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error(
        "Ошибка загрузки уведомлений:",
        err.response?.data || err.message
      );

      set({
        loading: false,
        error:
          err.response?.data?.message ||
          err.message ||
          "Не удалось загрузить уведомления",
      });
    }
  },

  // =====================================================
  // ОТМЕТИТЬ ОДНО УВЕДОМЛЕНИЕ ПРОЧИТАННЫМ
  // =====================================================

  markAsRead: async (id) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      await api.patch(
        `/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Обновляем список после возможной очистки старых записей.
      await get().fetchNotifications();
    } catch (err) {
      console.error(
        "Ошибка отметки уведомления:",
        err.response?.data || err.message
      );
    }
  },

  // =====================================================
  // ОТМЕТИТЬ ВСЕ УВЕДОМЛЕНИЯ ПРОЧИТАННЫМИ
  // =====================================================

  markAllAsRead: async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      await api.patch(
        "/notifications/read-all",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await get().fetchNotifications();
    } catch (err) {
      console.error(
        "Ошибка отметки всех уведомлений:",
        err.response?.data || err.message
      );
    }
  },

  // =====================================================
  // УДАЛИТЬ ОДНО УВЕДОМЛЕНИЕ
  // =====================================================

  deleteNotification: async (id) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return false;

      await api.delete(`/notifications/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set((state) => ({
        notifications: state.notifications.filter(
          (notification) => notification._id !== id
        ),
      }));

      return true;
    } catch (err) {
      console.error(
        "Ошибка удаления уведомления:",
        err.response?.data || err.message
      );

      return false;
    }
  },

  // =====================================================
  // УДАЛИТЬ ВСЕ УВЕДОМЛЕНИЯ
  // =====================================================

  deleteAllNotifications: async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return false;

      await api.delete("/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set({
        notifications: [],
        error: null,
      });

      return true;
    } catch (err) {
      console.error(
        "Ошибка удаления всех уведомлений:",
        err.response?.data || err.message
      );

      return false;
    }
  },
}));
