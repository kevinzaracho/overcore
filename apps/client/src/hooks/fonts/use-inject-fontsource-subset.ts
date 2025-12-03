import { useEffect } from "react";
import { TypeFontSource } from "./types";

export function useInjectFontsourceSubset(
  font: TypeFontSource | null | undefined,
  subset: string = "latin"
) {
  useEffect(() => {
    if (!font) return;

    // Evita inyectar estilos duplicados por ID de fuente
    if (document.querySelector(`style[data-fontsource="${font.id}"]`)) {
      return;
    }

    const style = document.createElement("style");
    style.setAttribute("data-fontsource", font.id);

    let fontFaceCss = "";
    let foundAtLeastOne = false;

    try {
      for (const [weightKey, weight] of Object.entries(font.variants)) {
        for (const [styleKey, variant] of Object.entries(weight)) {
          const subsetData = variant[subset];
          const url = subsetData?.url?.woff2;
          if (!url) continue;

          foundAtLeastOne = true;

          // Evita repetir preload links
          if (!document.querySelector(`link[href="${url}"]`)) {
            const link = document.createElement("link");
            link.rel = "preload";
            link.as = "font";
            link.href = url;
            link.type = "font/woff2";
            link.crossOrigin = "anonymous";
            document.head.appendChild(link);
          }

          fontFaceCss += `
            @font-face {
              font-family: '${font.family}';
              src: url('${url}') format('woff2');
              font-weight: ${weightKey};
              font-style: ${styleKey};
              font-display: swap;
              unicode-range: ${font.unicodeRange?.[subset] ?? "U+0000-00FF"};
            }
          `;
        }
      }

      if (foundAtLeastOne) {
        style.textContent = fontFaceCss.trim();
        document.head.appendChild(style);
      }
    } catch (err) {
      console.error("Error loading font:", err);
    }
  }, [font, subset]);
}
