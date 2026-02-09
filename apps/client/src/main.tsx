import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LazyApp } from "./app.lazy";
import { Fallback } from "@components/common/loader/Fallback";
import { initLogger } from "@overcore/shared/utils";

// Initialize frontend logger
initLogger({
  source: "client",
  apiUrl: import.meta.env.VITE_API_URL,
  consoleOutput: import.meta.env.DEV,
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<Fallback />}>
      <LazyApp />
    </Suspense>
  </StrictMode>
);
