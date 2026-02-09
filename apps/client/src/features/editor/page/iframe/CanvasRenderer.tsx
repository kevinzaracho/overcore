/**
 * Canvas Renderer
 *
 * Root component that runs inside the iframe canvas.
 * Receives page data from the parent editor via postMessage,
 * renders using the shared renderer, and sends interaction
 * events (clicks, hovers) back to the parent.
 *
 * This component owns its own MantineProvider, theme, and font loading.
 */

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import {
  MantineProvider,
  createTheme,
  DEFAULT_THEME,
  mergeMantineTheme,
  Box,
  type MantineThemeOverride,
  type MantineColorScheme,
} from "@mantine/core";
import { renderPage } from "@renderer/page-renderer";
import { useInjectCornerShape } from "@renderer/theme/use-inject-corner-shape";
import {
  sendToParent,
  onBridgeMessage,
  type ParentToCanvasMessage,
} from "@renderer/canvas-bridge";
import type { PageNode } from "@overcore/shared/schemas";

/** Internal state for the canvas renderer */
interface CanvasState {
  nodesJson: PageNode[];
  themeJson: Record<string, unknown> | null;
  canvasBackground: string;
  colorScheme: MantineColorScheme;
  fontFamilyMap: Record<string, string>;
  selectedNodeId: string | null;
  outlinedNodeId: string | null;
  previewProps: Record<string, Record<string, unknown>> | null;
  isReady: boolean;
}

const INITIAL_STATE: CanvasState = {
  nodesJson: [],
  themeJson: null,
  canvasBackground: "var(--mantine-color-body)",
  colorScheme: "auto",
  fontFamilyMap: {},
  selectedNodeId: null,
  outlinedNodeId: null,
  previewProps: null,
  isReady: false,
};

/**
 * Build a Mantine theme from themeJson, resolving font IDs.
 */
function buildMantineTheme(
  themeJson: Record<string, unknown> | null,
  fontFamilyMap: Record<string, string>
): MantineThemeOverride {
  if (!themeJson || typeof themeJson !== "object") {
    return DEFAULT_THEME;
  }

  const resolveFontFamily = (fontId: unknown): string | undefined => {
    if (typeof fontId !== "string" || !fontId) return undefined;
    if (fontFamilyMap[fontId]) return fontFamilyMap[fontId];
    return fontId;
  };

  try {
    const fontFamily = resolveFontFamily(themeJson.fontFamily);
    const headingsFontFamily = resolveFontFamily(
      (themeJson.headings as { fontFamily?: string } | undefined)?.fontFamily
    );
    const fontFamilyMonospace = resolveFontFamily(themeJson.fontFamilyMonospace);

    const fontOverrides: Record<string, unknown> = {};
    if (fontFamily) fontOverrides.fontFamily = fontFamily;
    if (fontFamilyMonospace) fontOverrides.fontFamilyMonospace = fontFamilyMonospace;
    if (headingsFontFamily && themeJson.headings) {
      fontOverrides.headings = {
        ...(themeJson.headings as object),
        fontFamily: headingsFontFamily,
      };
    }

    const baseTheme = createTheme({
      ...(themeJson as Parameters<typeof createTheme>[0]),
      ...fontOverrides,
    });

    return mergeMantineTheme(DEFAULT_THEME, baseTheme);
  } catch {
    return DEFAULT_THEME;
  }
}

export function CanvasRenderer() {
  const [state, setState] = useState<CanvasState>(INITIAL_STATE);
  const rootRef = useRef<HTMLDivElement>(null);

  // ─── Listen for parent messages ─────────────────────────────────
  useEffect(() => {
    const unsubscribe = onBridgeMessage<ParentToCanvasMessage>((msg) => {
      switch (msg.type) {
        case "CANVAS_INIT":
          setState((prev) => ({
            ...prev,
            nodesJson: msg.nodesJson,
            themeJson: msg.themeJson,
            canvasBackground: msg.canvasBackground,
            colorScheme: msg.colorScheme,
            fontFamilyMap: msg.fontFamilyMap,
            isReady: true,
          }));
          // Tell parent we're ready
          sendToParent({ type: "CANVAS_READY" });
          break;

        case "CANVAS_UPDATE_NODES":
          setState((prev) => ({ ...prev, nodesJson: msg.nodesJson }));
          break;

        case "CANVAS_SET_OUTLINED":
          setState((prev) => ({ ...prev, outlinedNodeId: msg.nodeId }));
          break;

        case "CANVAS_SET_SELECTED":
          setState((prev) => ({ ...prev, selectedNodeId: msg.nodeId }));
          break;

        case "CANVAS_SET_PREVIEW_PROPS":
          setState((prev) => ({ ...prev, previewProps: msg.previewProps }));
          break;

        case "CANVAS_UPDATE_THEME":
          setState((prev) => ({ ...prev, themeJson: msg.themeJson }));
          break;

        case "CANVAS_UPDATE_BACKGROUND":
          setState((prev) => ({ ...prev, canvasBackground: msg.canvasBackground }));
          break;

        case "CANVAS_UPDATE_COLOR_SCHEME":
          setState((prev) => ({ ...prev, colorScheme: msg.colorScheme }));
          break;

        case "CANVAS_UPDATE_FONT_MAP":
          setState((prev) => ({ ...prev, fontFamilyMap: msg.fontFamilyMap }));
          break;

        case "CANVAS_INJECT_FONT_CSS":
          // Inject @font-face CSS from parent into iframe document
          for (const { fontId, css } of msg.fonts) {
            if (!css || document.querySelector(`style[data-fontsource="${fontId}"]`)) continue;
            const style = document.createElement("style");
            style.setAttribute("data-fontsource", fontId);
            style.textContent = css;
            document.head.appendChild(style);
          }
          break;
      }
    });

    return unsubscribe;
  }, []);

  // ─── Build theme ─────────────────────────────────────────────────
  const theme = useMemo(
    () => buildMantineTheme(state.themeJson, state.fontFamilyMap),
    [state.themeJson, state.fontFamilyMap]
  );

  // Inject corner-shape CSS
  const cornerShape = state.themeJson?.cornerShape as string | undefined;
  useInjectCornerShape(cornerShape);

  // ─── Click handling (NCA algorithm) ──────────────────────────────
  // We send the raw click info to the parent, which handles the NCA
  // selection logic (since it owns the store and knows selectedNodeId)
  const handleClickCapture = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      const closestNode = target.closest("[data-node-id]");

      if (closestNode) {
        const nodeId = closestNode.getAttribute("data-node-id");
        if (!nodeId) return;

        e.stopPropagation();
        e.preventDefault();

        sendToParent({
          type: "CANVAS_NODE_CLICKED",
          nodeId,
          ctrlKey: e.ctrlKey || e.metaKey,
        });
      } else {
        sendToParent({ type: "CANVAS_CLICKED_EMPTY" });
      }
    },
    []
  );

  // ─── Hover handling ──────────────────────────────────────────────
  const lastHoveredRef = useRef<string | null>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const closestNode = target.closest("[data-node-id]");
    const nodeId = closestNode?.getAttribute("data-node-id") ?? null;

    if (nodeId !== lastHoveredRef.current) {
      lastHoveredRef.current = nodeId;
      // Optional: can be enabled for hover-to-outline
      // sendToParent({ type: "CANVAS_NODE_HOVERED", nodeId });
    }
  }, []);

  // ─── Context menu handling ───────────────────────────────────────
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const closestNode = target.closest("[data-node-id]");
    if (closestNode) {
      const nodeId = closestNode.getAttribute("data-node-id");
      if (nodeId) {
        e.preventDefault();
        sendToParent({
          type: "CANVAS_NODE_CONTEXT_MENU",
          nodeId,
          x: e.clientX,
          y: e.clientY,
        });
      }
    }
  }, []);

  // ─── Report canvas size changes ──────────────────────────────────
  useEffect(() => {
    if (!rootRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        sendToParent({
          type: "CANVAS_RESIZE",
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  // Don't render until we get the INIT message
  if (!state.isReady) {
    return null;
  }

  return (
    <MantineProvider
      theme={theme}
      defaultColorScheme={state.colorScheme}
      forceColorScheme={state.colorScheme === "auto" ? undefined : state.colorScheme}
    >
      <Box
        ref={rootRef}
        onClickCapture={handleClickCapture}
        onMouseMove={handleMouseMove}
        onContextMenu={handleContextMenu}
        style={{
          minHeight: "100vh",
          backgroundColor: state.canvasBackground,
        }}
      >
        {renderPage(state.nodesJson, {
          editorMode: true,
          selectedNodeId: state.selectedNodeId,
          outlinedNodeId: state.outlinedNodeId,
          fontFamilyMap: state.fontFamilyMap,
          previewProps: state.previewProps,
        })}
      </Box>
    </MantineProvider>
  );
}
