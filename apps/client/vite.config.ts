import dotenv from "dotenv";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react-swc";
import { viteBrandPlugin } from "@overcore/brand/vite";
import { defineConfig, Plugin } from "vite";
import fs from "fs";
import path from "path";
import packageJson from "./package.json";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// Plugin to generate version.json on build
function versionPlugin(): Plugin {
  return {
    name: "version-plugin",
    writeBundle() {
      const versionInfo = {
        version: packageJson.version,
        buildTime: Date.now(),
      };
      fs.writeFileSync(
        path.resolve(__dirname, "dist/version.json"),
        JSON.stringify(versionInfo)
      );
    },
  };
}

const DEV_HOST =
  process.env.VITE_DEV_HOST ?? process.env.DEV_HOST ?? "app.overcore.test";
const DEV_PORT = Number(
  process.env.VITE_DEV_PORT ?? process.env.DEV_PORT ?? 5200
);
const DEV_CERT_PATH =
  process.env.VITE_DEV_HTTPS_CERT ?? process.env.DEV_HTTPS_CERT ?? "./certs/_wildcard.overcore.test.pem";
const DEV_KEY_PATH =
  process.env.VITE_DEV_HTTPS_KEY ?? process.env.DEV_HTTPS_KEY ?? "./certs/_wildcard.overcore.test-key.pem";

// Only load HTTPS config if cert files exist (dev environment)
const certsExist = fs.existsSync(DEV_CERT_PATH) && fs.existsSync(DEV_KEY_PATH);
const HTTPS_CONFIG = certsExist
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
  envDir: path.resolve(__dirname, "../.."),
  plugins: [mdx(), react(), versionPlugin(), viteBrandPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __BUILD_TIME__: JSON.stringify(Date.now()),
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        canvas: path.resolve(__dirname, "canvas.html"),
      },
      output: {
        manualChunks: {
          // Separate Tabler icons into their own chunk (they are ~2MB)
          "tabler-icons": ["@tabler/icons-react"],
          // Separate Mantine core components
          "mantine-core": ["@mantine/core", "@mantine/hooks"],
          // Separate Mantine extensions
          "mantine-ext": [
            "@mantine/modals",
            "@mantine/notifications",
            "@mantine/dropzone",
            "@mantine/form",
            "@mantine/code-highlight",
          ],
          // Separate React Query
          "react-query": ["@tanstack/react-query"],
          // Separate virtualization
          "virtual": ["@tanstack/react-virtual"],
          // Separate Monaco Editor (heavy, only used in specific views)
          "monaco": ["@monaco-editor/react"],
          // Separate i18n
          "i18n": [
            "i18next",
            "react-i18next",
            "i18next-http-backend",
            "i18next-browser-languagedetector",
          ],
          // Separate animation library
          "framer": ["framer-motion"],
        },
      },
    },
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@lib": path.resolve(__dirname, "src/lib"),
      "@hooks": path.resolve(__dirname, "src/hooks"),
      "@components": path.resolve(__dirname, "src/components"),
      "@features": path.resolve(__dirname, "src/features"),
      "@providers": path.resolve(__dirname, "src/providers"),
      "@shared": path.resolve(__dirname, "../../packages/shared/src"),
      "@renderer": path.resolve(__dirname, "../../packages/renderer/src"),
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
