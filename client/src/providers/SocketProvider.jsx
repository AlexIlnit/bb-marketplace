import { useEffect } from "react";
import { socket } from "../socket";
import { useAuthStore } from "../store/authStore";

export default function SocketProvider({ children }) {
  useEffect(() => {
    let currentUserId = null;

    const connectSocket = () => {
      const user = useAuthStore.getState().user;

      if (!user?._id) {
        return;
      }

      // Не подключаем повторно для того же пользователя
      if (currentUserId === user._id && socket.connected) {
        return;
      }

      currentUserId = user._id;

      const handleConnect = () => {
        console.log("🟢 Socket connected");
        socket.emit("addUser", user._id);
      };

      const handleConnectError = (error) => {
        console.error("🔴 Socket connection error:", error.message);
      };

      socket.on("connect", handleConnect);
      socket.on("connect_error", handleConnectError);

      if (!socket.connected) {
        socket.connect();
      } else {
        handleConnect();
      }

      return () => {
        socket.off("connect", handleConnect);
        socket.off("connect_error", handleConnectError);
      };
    };

    const cleanup = connectSocket();

    return () => {
      cleanup?.();
      currentUserId = null;
    };
  }, []);

  return children;
}