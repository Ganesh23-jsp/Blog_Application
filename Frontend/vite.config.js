import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In development, every request that starts with /api is forwarded to the
// Express backend (Backend/.env has PORT=5001).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5001",
        changeOrigin: true,
      },
    },
  },
});
