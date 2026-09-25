import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    host: "localhost",
    port: 5173,

    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },

      "/socket.io": {
        target: "http://localhost:5000",
        changeOrigin: true,
        ws: true,
        secure: false,
      },
    },

    watch: {
      usePolling: true,
      interval: 100,
      ignored: [
        "**/node_modules/**",
      ],
    },

    hmr: {
      overlay: true,
    },

    allowedHosts: [
      "alexbox.pro",
      "www.alexbox.pro",
      "api.alexbox.pro",
    ],
  },
});