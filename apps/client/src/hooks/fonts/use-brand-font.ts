import { useFontsourceById } from "./use-fontsource-by-id";
import { useInjectFontsourceSubset } from "./use-inject-fontsource-subset";
import { brandFont } from "./local-fonts";

/**
 * Hook to load the brand font (Nunito) dynamically from Fontsource CDN
 * This should be called at the app root level to ensure the font is available
 */
export function useBrandFont() {
  const { data: font, isLoading, error } = useFontsourceById(brandFont.id);

  useInjectFontsourceSubset(font, "latin");

  return {
    font,
    isLoading,
    error,
    fontFamily: brandFont.fontFamily,
  };
}
