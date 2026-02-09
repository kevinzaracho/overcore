import { useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useFavicon } from "./use-favicon";
import { Favicon } from "./favicon";

function toBase64(str: string): string {
  const uint8Array = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < uint8Array.length; i++) {
    binary += String.fromCharCode(uint8Array[i]);
  }
  return btoa(binary);
}

/**
 * Generate a favicon data URL from primitive props.
 * Accepts fill/fillText instead of a React element to allow proper memoization.
 */
export function useFaviconFromComponent(fill: string, fillText?: string) {
  const dataUrl = useMemo(() => {
    const markup = renderToStaticMarkup(<Favicon fill={fill} fillText={fillText} />);
    const base64 = toBase64(markup);
    return `data:image/svg+xml;base64,${base64}`;
  }, [fill, fillText]);

  useFavicon(dataUrl);
}
