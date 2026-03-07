import dotenv from "dotenv";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";
import fs from "fs";
import path from "path";
import { viteBrandPlugin } from "@overcore/brand/vite";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const DEV_HOST = process.env.VITE_AUTH_DEV_HOST ?? "auth.overcore.test";
const DEV_PORT = Number(process.env.VITE_AUTH_DEV_PORT ?? 5500);
const DEV_CERT_PATH =
  process.env.VITE_AUTH_DEV_HTTPS_CERT ?? "./certs/_wildcard.overcore.test.pem";
const DEV_KEY_PATH =
  process.env.VITE_AUTH_DEV_HTTPS_KEY ?? "./certs/_wildcard.overcore.test-key.pem";

// Only load HTTPS config if cert files exist (dev environment)
const certsExist = fs.existsSync(DEV_CERT_PATH) && fs.existsSync(DEV_KEY_PATH);
const HTTPS_CONFIG = certsExist
  ? {
      cert: fs.readFileSync(DEV_CERT_PATH),
      key: fs.readFileSync(DEV_KEY_PATH),
    }
  : undefined;

const DEV_ORIGIN =
  process.env.VITE_AUTH_DEV_ORIGIN ??
  `${HTTPS_CONFIG ? "https" : "http"}://${DEV_HOST}:${DEV_PORT}`;

// https://vite.dev/config/
export default defineConfig({
  envDir: path.resolve(__dirname, "../.."),
  plugins: [react(), viteBrandPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "tabler-icons": ["@tabler/icons-react"],
          "mantine-core": ["@mantine/core", "@mantine/hooks"],
          "mantine-ext": ["@mantine/notifications"],
          "react-query": ["@tanstack/react-query"],
          i18n: ["i18next", "react-i18next", "i18next-http-backend"],
        },
      },
    },
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@lib": path.resolve(__dirname, "src/lib"),
      "@components": path.resolve(__dirname, "src/components"),
      "@features": path.resolve(__dirname, "src/features"),
      "@providers": path.resolve(__dirname, "src/providers"),
      "@shared": path.resolve(__dirname, "../../packages/shared/src"),
    },
  },
  server: {
    host: DEV_HOST,
    port: DEV_PORT,
    strictPort: true,
    origin: DEV_ORIGIN,
    https: HTTPS_CONFIG,
  },
});
