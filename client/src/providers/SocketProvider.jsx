
import { useEffect } from "react";

import { socket } from "../socket";
import { useAuthStore } from "../store/authStore";
import useClubStore from "../store/clubStore";

const CLUB_EVENTS = [
  "club:post:created",
  "club:post:pending",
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
    const initialAuth = useAuthStore.getState();

    let currentUserId =
      initialAuth.user?._id?.toString() || null;

    let currentToken =
      initialAuth.token || localStorage.getItem("token") || null;

    // ==========================================
    // ПОДГОТОВКА АВТОРИЗАЦИИ SOCKET
    // ==========================================

    const updateSocketAuth = () => {
      const auth = useAuthStore.getState();

      const token =
        auth.token || localStorage.getItem("token") || null;

      socket.auth = {
        token,
      };

      return {
        userId: auth.user?._id?.toString() || null,
        token,
      };
    };

    // ==========================================
    // ПОДКЛЮЧЕНИЕ
    // ==========================================
const isDev = import.meta.env.DEV;

const handleConnect = () => {
  if (!isDev) return;

  const user = useAuthStore.getState().user;

  console.log(
    "🟢 Socket connected:",
    user?._id || "guest"
  );
};

const handleConnectError = (error) => {
  if (!isDev) return;

  console.error(
    "🔴 Socket connection error:",
    error.message
  );
};

const handleDisconnect = (reason) => {
  if (!isDev) return;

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
    // АВТОРИЗАЦИЯ / ВЫХОД / ОБНОВЛЕНИЕ ТОКЕНА
    // ==========================================

    const unsubscribe = useAuthStore.subscribe((state) => {
      const nextUserId =
        state.user?._id?.toString() || null;

      const nextToken =
        state.token || localStorage.getItem("token") || null;

      // Важно учитывать не только смену пользователя,
      // но и обновление JWT у того же пользователя.
      if (
        nextUserId === currentUserId &&
        nextToken === currentToken
      ) {
        return;
      }

      currentUserId = nextUserId;
      currentToken = nextToken;

      socket.auth = {
        token: nextToken,
      };

      // Переподключаемся с новыми данными авторизации.
      socket.disconnect();
      socket.connect();
    });

    // ==========================================
    // ПЕРВОЕ ПОДКЛЮЧЕНИЕ
    // ==========================================

    updateSocketAuth();

    if (!socket.connected) {
      socket.connect();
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
