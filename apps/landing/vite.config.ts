import dotenv from "dotenv";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";
import fs from "fs";
import path from "path";
import { viteBrandPlugin } from "@overcore/brand/vite";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const DEV_HOST = process.env.VITE_LANDING_DEV_HOST ?? "landing.overcore.test";
const DEV_PORT = Number(process.env.VITE_LANDING_DEV_PORT ?? 5400);
const DEV_CERT_PATH = process.env.VITE_LANDING_DEV_HTTPS_CERT ?? "./certs/_wildcard.overcore.test.pem";
const DEV_KEY_PATH = process.env.VITE_LANDING_DEV_HTTPS_KEY ?? "./certs/_wildcard.overcore.test-key.pem";

// Only load HTTPS config if cert files exist (dev environment)
const certsExist = fs.existsSync(DEV_CERT_PATH) && fs.existsSync(DEV_KEY_PATH);
const HTTPS_CONFIG = certsExist
  ? {
      cert: fs.readFileSync(DEV_CERT_PATH),
      key: fs.readFileSync(DEV_KEY_PATH),
    }
  : undefined;

const DEV_ORIGIN =
  process.env.VITE_LANDING_DEV_ORIGIN ??
  `${HTTPS_CONFIG ? "https" : "http"}://${DEV_HOST}:${DEV_PORT}`;

// https://vite.dev/config/
export default defineConfig({
  envDir: path.resolve(__dirname, "../.."),
  plugins: [react(), viteBrandPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify("1.0.0"),
    __BUILD_TIME__: JSON.stringify(Date.now()),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate Tabler icons into their own chunk
          "tabler-icons": ["@tabler/icons-react"],
          // Separate Mantine core components
          "mantine-core": ["@mantine/core", "@mantine/hooks"],
          // Separate Framer Motion
          "framer-motion": ["framer-motion"],
        },
      },
    },
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "src"),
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
