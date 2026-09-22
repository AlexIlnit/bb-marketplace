import { useEffect } from "react";
import { socket } from "../socket";
import { useAuthStore } from "../store/authStore";

export default function SocketProvider({ children }) {
  useEffect(() => {
    const connectSocket = () => {
      const user = useAuthStore.getState().user;

      if (!user?._id) {
        console.log("⚠️ Пользователь не авторизован");
        return;
      }


      socket.connect();

      const handleConnect = () => {
        
        socket.emit("addUser", user._id);

        
      };

      const handleConnectError = (error) => {
        console.error(
          "🔴 Socket connection error:",
          error.message
        );
      };

      socket.on("connect", handleConnect);
      socket.on("connect_error", handleConnectError);

      return () => {
        socket.off("connect", handleConnect);
        socket.off("connect_error", handleConnectError);

        if (socket.connected) {
          socket.disconnect();
        }

        console.log("🔌 Socket disconnected");
      };
    };

    return connectSocket();
  }, []);

  return children;
}