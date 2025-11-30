import "dotenv/config";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";
import fs from "fs";
import path from "path";

const DEV_HOST =
  process.env.VITE_DEV_HOST ?? process.env.DEV_HOST ?? "localhost";
const DEV_PORT = Number(
  process.env.VITE_DEV_PORT ?? process.env.DEV_PORT ?? 5200
);
const DEV_CERT_PATH =
  process.env.VITE_DEV_HTTPS_CERT ?? process.env.DEV_HTTPS_CERT;
const DEV_KEY_PATH =
  process.env.VITE_DEV_HTTPS_KEY ?? process.env.DEV_HTTPS_KEY;
const HTTPS_CONFIG =
  DEV_CERT_PATH && DEV_KEY_PATH
    ? {
        cert: fs.readFileSync(DEV_CERT_PATH),
        key: fs.readFileSync(DEV_KEY_PATH),
      }
    : undefined;
const DEV_ORIGIN =
  process.env.VITE_DEV_ORIGIN ??
  process.env.DEV_ORIGIN ??
  `${HTTPS_CONFIG ? "https" : "http"}://${DEV_HOST}:${DEV_PORT}`;

// https://vite.dev/config/
export default defineConfig({
  plugins: [mdx(), react()],
  resolve: {
    alias: {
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
