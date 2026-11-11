
import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL;

const SOCKET_URL = API_URL
  ? API_URL.replace(/\/api\/?$/, "")
  : window.location.origin;

// console.log("🔥 SOCKET_URL:", SOCKET_URL);

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  timeout: 20000,
});
