import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL;

const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");

console.log("🔥 SOCKET_URL:", SOCKET_URL);

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
});