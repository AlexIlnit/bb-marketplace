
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
    let appliedAuth = null;

    const isDev = import.meta.env.DEV;

    // Подключение с актуальной авторизацией.
    const syncSocket = (authState) => {
      const { authStatus, token } = authState;

      // Не подключаемся, пока восстанавливаем сессию.
      if (
  authStatus === "checking" ||
  authStatus === "error"
) {
        appliedAuth = null;

        if (socket.connected) {
          socket.disconnect();
        }

        return;
      }

      const currentToken =
        authStatus === "authenticated"
          ? token || localStorage.getItem("token")
          : null;

      const authKey = currentToken
        ? `authenticated:${currentToken}`
        : "guest";

      // Нет необходимости переподключаться без изменений.
      if (appliedAuth === authKey) {
        return;
      }

      appliedAuth = authKey;

      socket.auth = {
        token: currentToken,
      };

      if (socket.connected) {
        socket.disconnect();
      }

      socket.connect();
    };

    // События подключения.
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

    // События клуба.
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

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    // Следим за авторизацией.
    const unsubscribe = useAuthStore.subscribe(
      (state) => {
        syncSocket(state);
      }
    );

    // Первичная синхронизация.
    syncSocket(useAuthStore.getState());

    return () => {
      unsubscribe();

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);

      CLUB_EVENTS.forEach((event) => {
        socket.off(event, clubHandlers[event]);
      });

      appliedAuth = null;
      socket.disconnect();
    };
  }, []);

  return children;
}
