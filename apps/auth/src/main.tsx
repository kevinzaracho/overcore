import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LazyApp } from "./app.lazy";
import { SimpleFallback } from "@components/common/loader/SimpleFallback";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<SimpleFallback />}>
      <LazyApp />
    </Suspense>
  </StrictMode>
);
