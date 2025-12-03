import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LazyApp } from "./app.lazy";
import { Fallback } from "@components/common/loader/fallback";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={<Fallback />}>
      <LazyApp />
    </Suspense>
  </StrictMode>
);
