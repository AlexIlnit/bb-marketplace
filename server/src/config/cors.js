
const allowedOrigins = [
  "https://zeo.by",
  "https://www.zeo.by",
];

// Локальные адреса разрешаем только в режиме разработки.
if (process.env.NODE_ENV !== "production") {
  allowedOrigins.push(
    "http://localhost:5173",
    "http://localhost:4173",
    "http://localhost:3000"
  );
}

export const checkOrigin = (origin, callback) => {
  // Разрешаем запросы без Origin (например, серверные запросы).
  if (!origin) {
    return callback(null, true);
  }

  if (allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  // Не разрешаем посторонний Origin.
  return callback(null, false);
};

export const corsOptions = {
  origin: checkOrigin,
  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

export { allowedOrigins };
