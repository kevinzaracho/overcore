/**
 * Canvas Entry Point
 *
 * This is the entry point for the iframe canvas.
 * It mounts a minimal React app that receives page data via postMessage
 * and renders it using the shared renderer package.
 *
 * This runs in isolation from the main editor — own React tree,
 * own MantineProvider, own CSS context.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CanvasRenderer } from "./features/editor/page/iframe/CanvasRenderer";

// Import Mantine core styles (isolated from the parent editor)
import "@mantine/core/styles.css";

createRoot(document.getElementById("canvas-root")!).render(
  <StrictMode>
    <CanvasRenderer />
  </StrictMode>
);
