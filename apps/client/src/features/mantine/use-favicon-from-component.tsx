import { useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useFavicon } from "./use-favicon";

function toBase64(str: string): string {
  const uint8Array = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < uint8Array.length; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}

export function useFaviconFromComponent(component: React.ReactElement) {
  const dataUrl = useMemo(() => {
    const markup = renderToStaticMarkup(component);
    const base64 = toBase64(markup);
    return `data:image/svg+xml;base64,${base64}`;
  }, [component]);

  useFavicon(dataUrl);
}
