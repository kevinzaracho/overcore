/**
 * Canvas Bridge Protocol
 *
 * Typed message protocol for communication between the parent editor
 * and the iframe canvas. Uses postMessage for cross-frame communication.
 *
 * The iframe renders the page content in isolation (own MantineProvider,
 * own CSS, own React tree), while the parent handles the editor UI
 * (sidebar, inspector, toolbar).
 */

import type { PageNode } from "@overcore/shared/schemas";

// ─── Parent → Canvas Messages ─────────────────────────────────────────

export type ParentToCanvasMessage =
  | {
      type: "CANVAS_INIT";
      nodesJson: PageNode[];
      themeJson: Record<string, unknown> | null;
      canvasBackground: string;
      colorScheme: "light" | "dark" | "auto";
      fontFamilyMap: Record<string, string>;
    }
  | {
      type: "CANVAS_UPDATE_NODES";
      nodesJson: PageNode[];
    }
  | {
      type: "CANVAS_SET_OUTLINED";
      nodeId: string | null;
    }
  | {
      type: "CANVAS_SET_SELECTED";
      nodeId: string | null;
    }
  | {
      type: "CANVAS_SET_PREVIEW_PROPS";
      previewProps: Record<string, Record<string, unknown>> | null;
    }
  | {
      type: "CANVAS_UPDATE_THEME";
      themeJson: Record<string, unknown> | null;
    }
  | {
      type: "CANVAS_UPDATE_BACKGROUND";
      canvasBackground: string;
    }
  | {
      type: "CANVAS_UPDATE_COLOR_SCHEME";
      colorScheme: "light" | "dark" | "auto";
    }
  | {
      type: "CANVAS_UPDATE_FONT_MAP";
      fontFamilyMap: Record<string, string>;
    }
  | {
      type: "CANVAS_INJECT_FONT_CSS";
      /** Array of { fontId, css } for @font-face injection in iframe */
      fonts: Array<{ fontId: string; css: string }>;
    }
  | {
      type: "CANVAS_SET_VIEWPORT";
      width: number | null;
      label: string;
    }
  | {
      type: "CANVAS_DND_START";
      nodeType: string;
      label: string;
    }
  | {
      type: "CANVAS_DND_MOVE";
      x: number;
      y: number;
    }
  | {
      type: "CANVAS_DND_END";
    }
  | {
      type: "CANVAS_DND_CANCEL";
    };

// ─── Canvas → Parent Messages ─────────────────────────────────────────

export type CanvasToParentMessage =
  | {
      type: "CANVAS_READY";
    }
  | {
      type: "CANVAS_NODE_CLICKED";
      nodeId: string;
      ctrlKey: boolean;
    }
  | {
      type: "CANVAS_NODE_HOVERED";
      nodeId: string | null;
    }
  | {
      type: "CANVAS_CLICKED_EMPTY";
    }
  | {
      type: "CANVAS_NODE_CONTEXT_MENU";
      nodeId: string;
      x: number;
      y: number;
    }
  | {
      type: "CANVAS_DND_DROP";
      targetNodeId: string | null;
      position: "before" | "after" | "inside";
      index: number;
    }
  | {
      type: "CANVAS_NODE_RECTS";
      rects: Record<string, { top: number; left: number; width: number; height: number }>;
    }
  | {
      type: "CANVAS_RESIZE";
      width: number;
      height: number;
    };

// ─── Bridge Utilities ─────────────────────────────────────────────────

/** Message wrapper with source identifier to avoid processing unrelated messages */
export interface BridgeMessage<T = ParentToCanvasMessage | CanvasToParentMessage> {
  source: "overcore-canvas-bridge";
  payload: T;
}

/** Wrap a message with the bridge source identifier */
export function wrapMessage<T extends ParentToCanvasMessage | CanvasToParentMessage>(
  payload: T
): BridgeMessage<T> {
  return { source: "overcore-canvas-bridge", payload };
}

/** Check if a MessageEvent is from our bridge */
export function isBridgeMessage(
  event: MessageEvent
): event is MessageEvent<BridgeMessage> {
  return (
    event.data &&
    typeof event.data === "object" &&
    event.data.source === "overcore-canvas-bridge"
  );
}

/** Send a message from parent to canvas iframe */
export function sendToCanvas(
  iframe: HTMLIFrameElement | null,
  message: ParentToCanvasMessage
): void {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(wrapMessage(message), window.location.origin);
}

/** Send a message from canvas iframe to parent */
export function sendToParent(message: CanvasToParentMessage): void {
  if (!window.parent || window.parent === window) return;
  window.parent.postMessage(wrapMessage(message), window.location.origin);
}

/** Subscribe to bridge messages (works in both parent and iframe) */
export function onBridgeMessage<T extends ParentToCanvasMessage | CanvasToParentMessage>(
  handler: (message: T) => void
): () => void {
  const listener = (event: MessageEvent) => {
    if (event.origin !== window.location.origin) return;
    if (isBridgeMessage(event)) {
      handler(event.data.payload as T);
    }
  };
  window.addEventListener("message", listener);
  return () => window.removeEventListener("message", listener);
}
