/**
 * Re-export from @overcore/fonts
 * Kept for backwards compatibility
 */

import { useEffect } from "react";
import type { FontSource } from "@overcore/fonts";
import { injectFontFace } from "@overcore/fonts";

export function useInjectFontsourceSubset(
  font: FontSource | null | undefined,
  subset: string = "latin"
) {
  useEffect(() => {
    if (!font) return;
    injectFontFace(font, subset);
  }, [font, subset]);
}
