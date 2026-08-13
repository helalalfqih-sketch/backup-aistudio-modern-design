import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: false,
      workbox: {
        maximumFileSizeToCacheInBytes: 5000000,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        cleanupOutdatedCaches: true,
        navigateFallbackDenylist: [
          /\/api\//,
          /supabase\.co\/auth\//,
          /supabase\.co\/rest\/v1\//,
          /supabase\.co\/storage\/v1\/object\/authenticated/,
          /supabase\.co\/functions\/v1\//,
        ],
      },
    }),
  ],
  resolve: {
    dedupe: ["three"],
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
});



