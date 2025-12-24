import "@mantine/code-highlight/styles.css";
import {
  createTheme,
  DEFAULT_THEME,
  MantineProvider,
  MantineTheme,
  mergeMantineTheme,
} from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import "@mantine/notifications/styles.css";
import { ReactNode, useMemo } from "react";
import { useParams } from "react-router";
import { useQueryThemeEditor } from "@features/editor/theme/hooks/useQueryThemeEditor";
import { useThemeEditorStore } from "@features/editor/theme/store/themeEditorStore";
import { useBrandFont } from "@hooks/fonts/use-brand-font";
import { useFontsourceById } from "@hooks/fonts/use-fontsource-by-id";
import { useInjectFontsourceSubset } from "@hooks/fonts/use-inject-fontsource-subset";
import { useInjectCornerShape } from "@hooks/useInjectCornerShape";
import { useQueryCurrentTheme } from "@features/projects/hooks/useCurrentTheme";

export function ProviderMantine({ children }: { children?: ReactNode }) {
  const { themeId, projectId } = useParams<{
    themeId: string;
    projectId: string;
  }>();

  // Priority 1: Use themeId from params if available
  const { queryThemeEditor } = useQueryThemeEditor({ themeId });

  // Priority 2: If no themeId but projectId exists, fetch current theme from project
  const { queryCurrentTheme } = useQueryCurrentTheme({
    projectId: !themeId && projectId ? projectId : "",
  });

  // Get theme editor store for live preview (includes preview overrides)
  // Use individual selectors to ensure proper reactivity
  const storeCurrentThemeId = useThemeEditorStore((state) => state.currentThemeId);
  const storeThemeData = useThemeEditorStore((state) => state.themeData);
  const storePreviewOverrides = useThemeEditorStore((state) => state.previewOverrides);
  const getEffectiveThemeData = useThemeEditorStore((state) => state.getEffectiveThemeData);

  // Determine which theme data to use
  // Priority: Store effectiveThemeData (with previews) > Store themeData > Query data
  // Note: storeThemeData and storePreviewOverrides are included to trigger re-render when store changes
  const themeData = useMemo(() => {
    // If we're in theme editor mode (themeId matches store), use store data with preview
    if (themeId && storeCurrentThemeId === themeId) {
      // Use effective theme data which includes preview overrides
      const effectiveData = getEffectiveThemeData();
      if (!effectiveData) return undefined;
      return effectiveData as unknown as MantineTheme;
    }

    // Priority 1: Theme from themeId param (query)
    if (themeId && queryThemeEditor.data?.json) {
      return queryThemeEditor.data.json as unknown as MantineTheme | undefined;
    }

    // Priority 2: Current theme from project
    if (!themeId && projectId && queryCurrentTheme.data?.json) {
      return queryCurrentTheme.data.json as unknown as MantineTheme | undefined;
    }

    return undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- storeThemeData and storePreviewOverrides are intentionally included to trigger re-render
  }, [
    themeId,
    projectId,
    queryThemeEditor.data?.json,
    queryCurrentTheme.data?.json,
    storeCurrentThemeId,
    storeThemeData,
    storePreviewOverrides,
    getEffectiveThemeData,
  ]);

  // Load brand font (Nunito) for UI elements
  useBrandFont();

  // Fetch font data for custom fonts
  const { data: themeFontFamily } = useFontsourceById(
    themeData?.fontFamily && themeData.fontFamily !== DEFAULT_THEME.fontFamily
      ? themeData.fontFamily
      : undefined
  );

  const { data: themeFontFamilyMonospace } = useFontsourceById(
    themeData?.fontFamilyMonospace &&
      themeData.fontFamilyMonospace !== DEFAULT_THEME.fontFamilyMonospace
      ? themeData.fontFamilyMonospace
      : undefined
  );

  const { data: themeHeadingsFontFamily } = useFontsourceById(
    themeData?.headings?.fontFamily &&
      themeData.headings.fontFamily !== DEFAULT_THEME.headings.fontFamily
      ? themeData.headings.fontFamily
      : undefined
  );

  // Inject font stylesheets
  useInjectFontsourceSubset(themeFontFamily, "latin");
  useInjectFontsourceSubset(themeFontFamilyMonospace, "latin");
  useInjectFontsourceSubset(themeHeadingsFontFamily, "latin");

  // Inject corner-shape CSS (custom theme extension)
  const cornerShape = (themeData as Record<string, unknown> | undefined)?.cornerShape as string | undefined;
  useInjectCornerShape(cornerShape);

  // Build the font families object with proper CSS format
  const fontFamilies = useMemo(() => {
    return {
      ...(themeFontFamily
        ? {
            fontFamily: `'${themeFontFamily.family}', ${themeFontFamily.category}`,
          }
        : {}),

      ...(themeFontFamilyMonospace
        ? {
            fontFamilyMonospace: `'${themeFontFamilyMonospace.family}', ${themeFontFamilyMonospace.category}`,
          }
        : {}),

      ...(themeHeadingsFontFamily
        ? {
            headings: {
              ...themeData?.headings,
              fontFamily: `'${themeHeadingsFontFamily.family}', ${themeHeadingsFontFamily.category}`,
            },
          }
        : {}),
    };
  }, [themeFontFamily, themeFontFamilyMonospace, themeHeadingsFontFamily, themeData?.headings]);

  // Merge theme with font families
  const finalTheme = useMemo(() => {
    if (!themeData) return DEFAULT_THEME;

    const baseTheme = createTheme({
      ...themeData,
      ...fontFamilies,
    });

    return mergeMantineTheme(DEFAULT_THEME, baseTheme);
  }, [themeData, fontFamilies]);

  return (
    <MantineProvider defaultColorScheme="auto" theme={finalTheme}>
      <ModalsProvider
        labels={{
          cancel: "Cancel",
          confirm: "Confirm",
        }}
      >
        <Notifications position="top-right" />

        {children}
      </ModalsProvider>
    </MantineProvider>
  );
}
