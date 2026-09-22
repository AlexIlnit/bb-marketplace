import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL;

// Убираем /api:
// https://api.alexbox.pro/api
// ↓
// https://api.alexbox.pro
const SOCKET_URL = API_URL.replace(/\/api\/?$/, "");


export const socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
});