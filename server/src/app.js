
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { corsOptions } from "./config/cors.js";

import authRoutes from "./routes/authRoutes.js";
import listingRoutes from "./routes/listingRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminChatRoutes from "./routes/adminChatRoutes.js";
import ratingRoutes from "./routes/ratingRoutes.js";
import dealRoutes from "./routes/dealRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import clubRoutes from "./routes/clubRoutes.js";

const app = express();

// ================= SECURITY =================

// Не раскрываем используемый сервер.
app.disable("x-powered-by");

// Защитные HTTP-заголовки.
app.use(
  helmet({
    // CSP настроим отдельно после проверки ресурсов фронтенда.
    contentSecurityPolicy: false,

    // HSTS на полгода.
    strictTransportSecurity: {
      maxAge: 15552000,
      includeSubDomains: false,
      preload: false,
    },

    referrerPolicy: {
      policy: "strict-origin-when-cross-origin",
    },
  })
);

// Ограничиваем доступ к камере и микрофону.
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=()"
  );

  next();
});

// ================= CORS =================

app.use(cors(corsOptions));

// ================= BODY LIMITS =================

app.use(express.json({
  limit: "1mb",
}));

// ================= ROUTES =================

app.use("/api/auth", authRoutes);

app.use("/api/listings", listingRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/users", userRoutes);

app.use("/api/favorites", favoriteRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/notifications", notificationRoutes);

app.use("/api/admin", adminChatRoutes);

app.use("/api/ratings", ratingRoutes);

app.use("/api/deal", dealRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/club", clubRoutes);

// ================= HEALTH CHECK =================

app.get("/", (req, res) => {
  res.json({
    message: "API working",
  });
});

export default app;
