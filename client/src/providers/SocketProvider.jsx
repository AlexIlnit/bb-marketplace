
import { useEffect } from "react";

import { socket } from "../socket";
import { useAuthStore } from "../store/authStore";
import useClubStore from "../store/clubStore";

const CLUB_EVENTS = [
  "club:post:created",
  "club:post:approved",
  "club:post:hidden",
  "club:post:deleted",
  "club:post:liked",
  "club:post:unliked",
  "club:comment:created",
  "club:comment:deleted",
];

export default function SocketProvider({ children }) {
  useEffect(() => {
    let currentUserId =
      useAuthStore.getState().user?._id?.toString() || null;

    // ==========================================
    // ПОДКЛЮЧЕНИЕ
    // ==========================================

    const handleConnect = () => {
      const user = useAuthStore.getState().user;

      if (user?._id) {
        socket.emit("addUser", user._id);

        console.log(
          "🟢 Socket connected:",
          user._id
        );
      } else {
        console.log("🟢 Socket connected: guest");
      }
    };

    const handleConnectError = (error) => {
      console.error(
        "🔴 Socket connection error:",
        error.message
      );
    };

    const handleDisconnect = (reason) => {
      console.log(
        "🟡 Socket disconnected:",
        reason
      );
    };

    // ==========================================
    // REALTIME: КЛУБ ZEO
    // ==========================================

    const clubHandlers = {};

    CLUB_EVENTS.forEach((event) => {
      const handler = (payload) => {
        useClubStore
          .getState()
          .handleSocketEvent(event, payload);
      };

      clubHandlers[event] = handler;

      socket.on(event, handler);
    });

    // ==========================================
    // СОБЫТИЯ ПОДКЛЮЧЕНИЯ
    // ==========================================

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    // ==========================================
    // АВТОРИЗАЦИЯ / ВЫХОД
    // ==========================================

    const unsubscribe = useAuthStore.subscribe((state) => {
      const nextUserId =
        state.user?._id?.toString() || null;

      if (nextUserId === currentUserId) {
        return;
      }

      currentUserId = nextUserId;

      // Отключаем старую пользовательскую сессию
      if (socket.connected) {
        socket.disconnect();
      }

      // Подключаем новую сессию
      socket.connect();
    });

    // ==========================================
    // ПЕРВОЕ ПОДКЛЮЧЕНИЕ
    // ==========================================

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    // ==========================================
    // ОЧИСТКА
    // ==========================================

    return () => {
      unsubscribe();

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);

      CLUB_EVENTS.forEach((event) => {
        socket.off(event, clubHandlers[event]);
      });

      socket.disconnect();
    };
  }, []);

  return children;
}
