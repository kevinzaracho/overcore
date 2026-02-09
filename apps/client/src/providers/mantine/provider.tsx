import "@mantine/code-highlight/styles.css";
import {
  createTheme,
  DEFAULT_THEME,
  MantineProvider,
  MantineThemeOverride,
  mergeMantineTheme,
} from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import "@mantine/notifications/styles.css";
import { createContext, ReactNode, useContext, useMemo } from "react";
import { useParams, useSearchParams } from "react-router";
import { useQueryThemeEditor } from "@features/editor/theme/hooks/useQueryThemeEditor";
import { useThemeEditorStore } from "@features/editor/theme/store/themeEditorStore";
import { usePageEditorStore } from "@features/pages/store/pageEditorStore";
import { useBrandFont } from "@hooks/fonts/use-brand-font";
import { useFontsourceById } from "@hooks/fonts/use-fontsource-by-id";
import { useInjectFontsourceSubset } from "@hooks/fonts/use-inject-fontsource-subset";
import { useInjectCornerShape } from "@hooks/useInjectCornerShape";
import { useQueryCurrentTheme } from "@features/projects/hooks/useCurrentTheme";
import { useQueryLocalTheme, useQueryLocalCurrentTheme } from "@lib/storage";
import { deepMerge } from "@lib/utils/deep-merge";

/**
 * Context that provides the raw resolved theme data (MantineThemeOverride)
 * for the current project/theme, regardless of the editor theme toggle.
 * Used by IframeCanvas to always send the project theme to the canvas.
 */
const ThemeDataContext = createContext<MantineThemeOverride | null>(null);

/** Hook to access the raw project theme data (for iframe canvas) */
export function useCurrentThemeData(): MantineThemeOverride | null {
  return useContext(ThemeDataContext);
}

/**
 * Context that provides a map of theme-level font IDs → resolved CSS font-family strings.
 * e.g. { "nunito": "'Nunito', sans-serif" }
 * Used by IframeCanvas to enrich the fontFamilyMap sent to the canvas iframe.
 */
const ThemeFontMapContext = createContext<Record<string, string>>({});

/** Hook to access theme-level font ID → CSS font-family mapping */
export function useThemeFontMap(): Record<string, string> {
  return useContext(ThemeFontMapContext);
}

export function ProviderMantine({ children }: { children?: ReactNode }) {
  const { themeId, projectId } = useParams<{
    themeId: string;
    projectId: string;
  }>();
  const [searchParams] = useSearchParams();
  const isLocalProject = searchParams.get("local") === "true";

  // === SERVER-BASED THEME QUERIES ===
  // Priority 1: Use themeId from params if available (server)
  const { queryThemeEditor } = useQueryThemeEditor({ 
    themeId: isLocalProject ? undefined : themeId 
  });

  // Priority 2: If no themeId but projectId exists, fetch current theme from project (server)
  const { queryCurrentTheme } = useQueryCurrentTheme({
    projectId: !isLocalProject && !themeId && projectId ? projectId : "",
  });

  // === LOCAL THEME QUERIES (for guest mode) ===
  // Query local theme when editing a local theme
  const queryLocalTheme = useQueryLocalTheme(
    isLocalProject && themeId ? projectId ?? null : null,
    isLocalProject ? themeId ?? null : null
  );

  // Query current local theme when viewing a local project
  const queryLocalCurrentTheme = useQueryLocalCurrentTheme(
    isLocalProject && !themeId && projectId ? projectId : null
  );

  // Get theme editor store for live preview (includes preview overrides)
  // Use individual selectors to ensure proper reactivity
  const storeCurrentThemeId = useThemeEditorStore((state) => state.currentThemeId);
  const storeThemeData = useThemeEditorStore((state) => state.themeData);
  const storePreviewOverrides = useThemeEditorStore((state) => state.previewOverrides);

  // Determine which theme data to use
  // Priority: Store effectiveThemeData (with previews) > Store themeData > Query data
  // Theme JSON from database/store is MantineThemeOverride (partial theme configuration)
  // Cast is needed because store uses @shared/schemas MantineThemeOverride which has compatible but different types
  const themeData = useMemo((): MantineThemeOverride | undefined => {
    // If we're in theme editor mode (themeId matches store), use store data with preview
    if (themeId && storeCurrentThemeId === themeId && storeThemeData) {
      // Calculate effective theme data by merging base with preview overrides
      if (storePreviewOverrides) {
        return deepMerge(
          storeThemeData as Record<string, unknown>,
          storePreviewOverrides as Record<string, unknown>
        ) as MantineThemeOverride;
      }
      return storeThemeData as MantineThemeOverride;
    }

    // === LOCAL PROJECT THEMES ===
    if (isLocalProject) {
      // Priority 1: Theme from local themeId param
      if (themeId && queryLocalTheme.data?.json) {
        return queryLocalTheme.data.json as MantineThemeOverride;
      }

      // Priority 2: Current local theme from project
      if (!themeId && projectId && queryLocalCurrentTheme.data?.json) {
        return queryLocalCurrentTheme.data.json as MantineThemeOverride;
      }

      return undefined;
    }

    // === SERVER PROJECT THEMES ===
    // Priority 1: Theme from themeId param (query)
    if (themeId && queryThemeEditor.data?.json) {
      return queryThemeEditor.data.json as MantineThemeOverride;
    }

    // Priority 2: Current theme from project
    if (!themeId && projectId && queryCurrentTheme.data?.json) {
      return queryCurrentTheme.data.json as MantineThemeOverride;
    }

    return undefined;
  }, [
    themeId,
    projectId,
    isLocalProject,
    queryThemeEditor.data?.json,
    queryCurrentTheme.data?.json,
    queryLocalTheme.data?.json,
    queryLocalCurrentTheme.data?.json,
    storeCurrentThemeId,
    storeThemeData,
    storePreviewOverrides,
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

  // Build a map of theme font IDs → resolved CSS font-family strings
  // This is used by the iframe canvas to resolve theme fonts
  const themeFontMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (themeFontFamily) {
      map[themeFontFamily.id] = `'${themeFontFamily.family}', ${themeFontFamily.category}`;
    }
    if (themeFontFamilyMonospace) {
      map[themeFontFamilyMonospace.id] = `'${themeFontFamilyMonospace.family}', ${themeFontFamilyMonospace.category}`;
    }
    if (themeHeadingsFontFamily) {
      map[themeHeadingsFontFamily.id] = `'${themeHeadingsFontFamily.family}', ${themeHeadingsFontFamily.category}`;
    }
    return map;
  }, [themeFontFamily, themeFontFamilyMonospace, themeHeadingsFontFamily]);

  // Merge theme with font families
  const finalTheme = useMemo(() => {
    if (!themeData) return DEFAULT_THEME;

    const baseTheme = createTheme({
      ...themeData,
      ...fontFamilies,
    });

    return mergeMantineTheme(DEFAULT_THEME, baseTheme);
  }, [themeData, fontFamilies]);

  // Read editor theme toggle — when OFF, editor UI uses default theme
  // but canvas (iframe) still gets the project theme via ThemeDataContext
  const applyThemeToEditor = usePageEditorStore((s) => s.applyThemeToEditor);
  const editorTheme = applyThemeToEditor ? finalTheme : DEFAULT_THEME;

  return (
    <ThemeDataContext.Provider value={themeData ?? null}>
    <ThemeFontMapContext.Provider value={themeFontMap}>
      <MantineProvider defaultColorScheme="auto" theme={editorTheme}>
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
    </ThemeFontMapContext.Provider>
    </ThemeDataContext.Provider>
  );
}
