/**
 * Iframe Canvas
 *
 * Host component in the parent editor that manages the iframe.
 * It creates the iframe element, sends data updates via postMessage,
 * and receives interaction events back from the canvas.
 *
 * This replaces the inline rendering in PageEditorCanvas — instead of
 * calling renderPage() directly, it delegates to the isolated iframe.
 */

import { useEffect, useRef, useCallback, useState } from "react";
import { Box, Center, Loader, useComputedColorScheme } from "@mantine/core";
import {
  sendToCanvas,
  onBridgeMessage,
  type CanvasToParentMessage,
} from "@renderer/canvas-bridge";
import type { PageNode } from "@overcore/shared/schemas";
import type { CanvasSettings } from "@features/pages/store/pageEditorStore";
import { useThemeEditorStore } from "@features/editor/theme/store/themeEditorStore";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { deepMerge } from "@lib/utils/deep-merge";

// ─── Viewport Presets ──────────────────────────────────────────────────

export interface ViewportPreset {
  label: string;
  width: number | null; // null = 100% (responsive)
  icon?: string;
}

export const VIEWPORT_PRESETS: ViewportPreset[] = [
  { label: "Desktop", width: null },
  { label: "Tablet", width: 768 },
  { label: "Mobile", width: 375 },
];

// ─── Props ─────────────────────────────────────────────────────────────

interface IframeCanvasProps {
  nodesJson: PageNode[];
  selectedNodeId: string | null;
  outlinedNodeId: string | null;
  canvasSettings: CanvasSettings;
  fontFamilyMap: Record<string, string>;
  previewProps: Record<string, Record<string, unknown>> | null;
  /** Current viewport preset index (0=Desktop, 1=Tablet, 2=Mobile) */
  viewportIndex?: number;
  /** Callback when a node is clicked in the canvas */
  onNodeClicked: (nodeId: string, ctrlKey: boolean) => void;
  /** Callback when empty canvas area is clicked */
  onEmptyClick: () => void;
  /** Callback when a node is hovered */
  onNodeHovered?: (nodeId: string | null) => void;
  /** Callback when a node context menu is requested */
  onNodeContextMenu?: (nodeId: string, x: number, y: number) => void;
}

export function IframeCanvas({
  nodesJson,
  selectedNodeId,
  outlinedNodeId,
  canvasSettings,
  fontFamilyMap,
  previewProps,
  viewportIndex = 0,
  onNodeClicked,
  onEmptyClick,
  onNodeHovered,
  onNodeContextMenu,
}: IframeCanvasProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);
  const initSentRef = useRef(false);
  const colorScheme = useComputedColorScheme();
  const setCanvasSize = usePageEditorStore((s) => s.setCanvasSize);

  // Reset canvasSize when unmounting so sidebar footer falls back to container rect
  useEffect(() => {
    return () => setCanvasSize(null);
  }, [setCanvasSize]);

  // Get theme data for the iframe
  const themeData = useThemeEditorStore((s) => s.themeData);
  const previewOverrides = useThemeEditorStore((s) => s.previewOverrides);

  const effectiveThemeJson = (() => {
    if (!themeData) return null;
    if (previewOverrides) {
      return deepMerge(
        themeData as Record<string, unknown>,
        previewOverrides as Record<string, unknown>
      ) as Record<string, unknown>;
    }
    return themeData as Record<string, unknown>;
  })();

  // Resolve canvas background to a CSS colour
  const resolveBackground = useCallback(
    (bg: string): string => {
      if (bg === "body") return "var(--mantine-color-body)";
      return bg;
    },
    []
  );

  // ─── Listen for messages from the iframe ──────────────────────────
  useEffect(() => {
    const unsubscribe = onBridgeMessage<CanvasToParentMessage>((msg) => {
      switch (msg.type) {
        case "CANVAS_READY":
          setIsReady(true);
          break;
        case "CANVAS_NODE_CLICKED":
          onNodeClicked(msg.nodeId, msg.ctrlKey);
          break;
        case "CANVAS_CLICKED_EMPTY":
          onEmptyClick();
          break;
        case "CANVAS_NODE_HOVERED":
          onNodeHovered?.(msg.nodeId);
          break;
        case "CANVAS_NODE_CONTEXT_MENU":
          onNodeContextMenu?.(msg.nodeId, msg.x, msg.y);
          break;
        case "CANVAS_RESIZE":
          setCanvasSize({ width: msg.width, height: msg.height });
          break;
      }
    });

    return unsubscribe;
  }, [onNodeClicked, onEmptyClick, onNodeHovered, onNodeContextMenu, setCanvasSize]);

  // ─── Send INIT when iframe loads ──────────────────────────────────
  const handleIframeLoad = useCallback(() => {
    if (initSentRef.current) return;
    initSentRef.current = true;

    sendToCanvas(iframeRef.current, {
      type: "CANVAS_INIT",
      nodesJson,
      themeJson: effectiveThemeJson,
      canvasBackground: resolveBackground(canvasSettings.backgroundColor),
      colorScheme,
      fontFamilyMap,
    });
  }, [nodesJson, effectiveThemeJson, canvasSettings.backgroundColor, colorScheme, fontFamilyMap, resolveBackground]);

  // ─── Sync nodesJson changes ───────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_UPDATE_NODES",
      nodesJson,
    });
  }, [nodesJson, isReady]);

  // ─── Sync outlined node ───────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_SET_OUTLINED",
      nodeId: outlinedNodeId,
    });
  }, [outlinedNodeId, isReady]);

  // ─── Sync selected node ──────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_SET_SELECTED",
      nodeId: selectedNodeId,
    });
  }, [selectedNodeId, isReady]);

  // ─── Sync preview props ──────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_SET_PREVIEW_PROPS",
      previewProps,
    });
  }, [previewProps, isReady]);

  // ─── Sync theme changes ──────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_UPDATE_THEME",
      themeJson: effectiveThemeJson,
    });
  }, [effectiveThemeJson, isReady]);

  // ─── Sync background changes ─────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_UPDATE_BACKGROUND",
      canvasBackground: resolveBackground(canvasSettings.backgroundColor),
    });
  }, [canvasSettings.backgroundColor, isReady, resolveBackground]);

  // ─── Sync color scheme ────────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_UPDATE_COLOR_SCHEME",
      colorScheme,
    });
  }, [colorScheme, isReady]);

  // ─── Sync font map ───────────────────────────────────────────────
  useEffect(() => {
    if (!isReady) return;
    sendToCanvas(iframeRef.current, {
      type: "CANVAS_UPDATE_FONT_MAP",
      fontFamilyMap,
    });
  }, [fontFamilyMap, isReady]);

  // ─── Viewport width ──────────────────────────────────────────────
  const viewport = VIEWPORT_PRESETS[viewportIndex] ?? VIEWPORT_PRESETS[0];

  // Build canvas URL (uses Vite multi-page entry)
  const canvasUrl = "/canvas.html";

  return (
    <Box
      h="100%"
      style={{
        overflow: "auto",
        backgroundColor: "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))",
        display: "flex",
        justifyContent: "center",
      }}
    >
      {!isReady && (
        <Center
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            backgroundColor: "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-7))",
          }}
        >
          <Loader size="lg" />
        </Center>
      )}

      <iframe
        ref={iframeRef}
        src={canvasUrl}
        onLoad={handleIframeLoad}
        title="Page Canvas"
        style={{
          border: viewport.width ? "1px solid var(--mantine-color-default-border)" : "none",
          width: viewport.width ? `${viewport.width}px` : "100%",
          height: "100%",
          minHeight: "100%",
          transition: "width 0.3s ease",
          backgroundColor: "transparent",
          display: "block",
        }}
      />
    </Box>
  );
}
