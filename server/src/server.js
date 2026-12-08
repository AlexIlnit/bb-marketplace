
import "./config/env.js";

import http from "http";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";

import app from "./app.js";
import User from "./models/User.js";
import { connectDB } from "./config/db.js";

// routes
import adminRoutes from "./routes/adminRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import siteSettingsRoutes from "./routes/siteSettingsRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import sitemapRoutes from "./routes/sitemapRoutes.js";

export const onlineUsers = new Map();

const PORT = process.env.PORT || 5000;

// Храним все сокеты каждого пользователя.
// onlineUsers остаётся Map(userId -> socketId),
// чтобы не ломать существующие обработчики приложения.
const userSockets = new Map();

// ================= DB =================

connectDB()
  .then(() => {
    // seedCategories();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// ================= HTTP SERVER =================

const server = http.createServer(app);

// ================= SOCKET.IO =================

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:4173",
      "https://zeo.by",
      "https://www.zeo.by",
    ],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  },
});

app.set("io", io);
app.set("onlineUsers", onlineUsers);

// ================= SOCKET AUTH =================

// Гости могут подключаться к публичным событиям.
// Если токен передан, он обязательно проверяется.
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      socket.user = null;
      socket.userId = null;
      return next();
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("Socket authentication unavailable"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id) {
      return next(new Error("Invalid token"));
    }

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return next(new Error("User not found"));
    }
    if (user.isBlocked) {
      return next(new Error("USER_BLOCKED"));
    }

    socket.user = user;
    socket.userId = String(user._id);

    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new Error("TOKEN_EXPIRED"));
    }

    return next(new Error("Invalid socket token"));
  }
});

// ================= SOCKET CONNECTION =================

io.on("connection", (socket) => {
  const userId = socket.userId;

  // ================= AUTHENTICATED USER =================

  if (userId) {
    // Личная комната пользователя.
    socket.join(`user:${userId}`);

    // Только подтверждённые сервером роли получают
    // доступ к закрытой комнате модерации клуба.
    if (
  !socket.user?.isBlocked &&
  (
    socket.user?.role === "admin" ||
    socket.user?.role === "moderator"
  )
) {
      socket.join("club:moderators");
    }

    let sockets = userSockets.get(userId);

    if (!sockets) {
      sockets = new Set();
      userSockets.set(userId, sockets);
    }

    const wasOffline = sockets.size === 0;

    sockets.add(socket.id);
    onlineUsers.set(userId, socket.id);

    // Уведомляем остальных только при переходе offline -> online.
    if (wasOffline) {
      socket.broadcast.emit("userOnline", userId);
    }
  }

  // ================= TYPING =================

  socket.on("typing", ({ receiverId, isTyping } = {}) => {
    if (!receiverId || !socket.userId) {
      return;
    }

    const receiverSocket = onlineUsers.get(String(receiverId));

    if (!receiverSocket) {
      return;
    }

    io.to(receiverSocket).emit("typing", {
      senderId: socket.userId,
      isTyping: Boolean(isTyping),
    });
  });

  // ================= DISCONNECT =================

  socket.on("disconnect", () => {
    if (!userId) {
      return;
    }

    const sockets = userSockets.get(userId);

    if (!sockets) {
      return;
    }

    sockets.delete(socket.id);

    if (sockets.size > 0) {
      // Пользователь всё ещё подключён в другой вкладке.
      // Переключаем активный socket для входящих typing-событий.
      const remainingSocketId = sockets.values().next().value;

      onlineUsers.set(userId, remainingSocketId);
      return;
    }

    userSockets.delete(userId);
    onlineUsers.delete(userId);

    io.emit("userOffline", userId);
  });
});

// ================= ROUTES =================

app.use("/api/admin", adminRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/settings", siteSettingsRoutes);
app.use("/api/messages", messageRoutes);
app.use("/", sitemapRoutes);

// ================= START SERVER =================

server.listen(PORT, () => {
  console.log(`Server started ${PORT}`);
});
