import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LazyApp } from "./app.lazy";
import { SimpleFallback } from "@overcore/shared/components";
import { initLogger } from "@overcore/shared/utils";

// Initialize frontend logger
initLogger({
  source: "admin",
  apiUrl: import.meta.env.VITE_API_URL,
  consoleOutput: import.meta.env.DEV,
});

initLogger({
  source: "admin",
  apiUrl: import.meta.env.VITE_API_URL,
  consoleOutput: import.meta.env.DEV,
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<SimpleFallback />}>
      <LazyApp />
    </Suspense>
  </StrictMode>
);
