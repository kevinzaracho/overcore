import { useIsomorphicEffect } from "@mantine/hooks";
import { useRef } from "react";

const MIME_TYPES: Record<string, string> = {
  ico: "image/x-icon",
  png: "image/png",
  svg: "image/svg+xml",
  gif: "image/gif",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

function inferMimeTypeFromUrlOrBase64(url: string): string | undefined {
  if (url.startsWith("data:")) {
    const match = url.match(/^data:([^;]+);/);
    return match?.[1];
  }

  const ext = url.split(".").pop()?.toLowerCase() ?? "";
  return MIME_TYPES[ext];
}

export function useFavicon(input: string) {
  const linkRef = useRef<HTMLLinkElement | null>(null);
  const originalFaviconsRef = useRef<HTMLLinkElement[]>([]);

  useIsomorphicEffect(() => {
    if (!input) return;

    // Guardamos todos los favicons originales una sola vez
    if (originalFaviconsRef.current.length === 0) {
      originalFaviconsRef.current = Array.from(
        document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]')
      );
    }

    // Eliminamos los favicons actuales
    document
      .querySelectorAll<HTMLLinkElement>('link[rel*="icon"]')
      .forEach((el) => document.head.removeChild(el));

    // Creamos el nuevo favicon
    const el = document.createElement("link");
    el.rel = "shortcut icon";

    const mime = inferMimeTypeFromUrlOrBase64(input);
    if (mime) el.type = mime;

    el.href = input;
    document.head.appendChild(el);
    linkRef.current = el;

    // Cleanup: restauramos los originales
    return () => {
      if (linkRef.current) {
        document.head.removeChild(linkRef.current);
        linkRef.current = null;
      }

      originalFaviconsRef.current.forEach((el) =>
        document.head.appendChild(el)
      );
      originalFaviconsRef.current = [];
    };
  }, [input]);
}
