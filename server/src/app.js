import express from "express";
import cors from "cors";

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

app.use(cors({
    origin: ["http://localhost:5173",
       "http://localhost:4173",
        "http://localhost:3000", 
        "https://zeo.by"],
    credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/listings",listingRoutes);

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

app.get("/", (req, res) => {
  res.json({
    message: "API working"
  });
});

export default app;