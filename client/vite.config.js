
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    dedupe: ["react", "react-dom"],
  },

  optimizeDeps: {
    include: ["react", "react-dom", "zustand"],
  },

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
      ignored: ["**/node_modules/**"],
    },

    hmr: {
      overlay: true,
    },

    allowedHosts: [
      "zeo.by",
      "www.zeo.by",
      "api.zeo.by",
    ],
  },
});
