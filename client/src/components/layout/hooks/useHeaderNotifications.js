
import { useEffect, useRef, useState } from "react";
import { useNotificationStore } from "../../../store/notificationStore.js";

export default function useHeaderNotifications(userId) {
  const [openNotif, setOpenNotif] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const soundRef = useRef(null);
  const prevIdsRef = useRef(new Set());
  const firstLoadRef = useRef(true);

  const notifications = useNotificationStore(
    (state) => state.notifications
  );
  const fetchNotifications = useNotificationStore(
    (state) => state.fetchNotifications
  );
  const markAsRead = useNotificationStore(
    (state) => state.markAsRead
  );

  // Первичная загрузка и обновление уведомлений.
  useEffect(() => {
    if (!userId) {
      firstLoadRef.current = true;
      prevIdsRef.current = new Set();
      return;
    }

    fetchNotifications();

    const intervalId = setInterval(() => {
      fetchNotifications();
    }, 15000);

    return () => clearInterval(intervalId);
  }, [userId, fetchNotifications]);

  // Подготовка звука и разблокировка воспроизведения.
  useEffect(() => {
    const sound = new Audio("/sounds/notification.mp3?v=2");

    sound.volume = 0.5;
    sound.preload = "auto";

    soundRef.current = sound;

    const unlock = () => {
      setSoundEnabled(true);
      document.removeEventListener("click", unlock);
    };

    document.addEventListener("click", unlock);

    return () => {
      document.removeEventListener("click", unlock);

      sound.pause();
      sound.removeAttribute("src");
      sound.load();

      soundRef.current = null;
    };
  }, []);

  // Звуковое оповещение только о новых уведомлениях.
  useEffect(() => {
    if (!soundEnabled || !userId) return;

    const currentNotifications = notifications || [];

    const currentIds = new Set(
      currentNotifications.map((item) => item._id)
    );

    // Первый ответ сервера не должен вызывать звук.
    if (firstLoadRef.current) {
      prevIdsRef.current = currentIds;
      firstLoadRef.current = false;
      return;
    }

    const hasNewNotification = currentNotifications.some(
      (item) => !prevIdsRef.current.has(item._id)
    );

    if (hasNewNotification) {
      soundRef.current?.play().catch(() => {});
    }

    prevIdsRef.current = currentIds;
  }, [notifications, soundEnabled, userId]);

  const unreadCount = (notifications || []).filter(
    (item) => !item.isRead
  ).length;

  return {
    notifications,
    unreadCount,
    openNotif,
    setOpenNotif,
    fetchNotifications,
    markAsRead,
  };
}
