import { createTheme } from "@mantine/core";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { database } from "./database";
import { useFontsourceById } from "@hooks/fonts/use-fontsource-by-id";
import { useInjectFontsourceSubset } from "@hooks/fonts/use-inject-fontsource-subset";
import { queryClient } from "@providers/query/client";
import { deepMerge } from "@lib/utils/deep-merge";
import { isDeepDifferent } from "@lib/utils/is-deep-different";
import {
  DEFAULT_THEME,
  defaultPreset,
  MantineTheme,
  Preset,
  storagePresets,
} from "./storage.presets";

const DB_KEY = "storage-working";

/**
 * This is a storage for the storage working theme.
 *
 * Changes made here are not saved to the storage presets.
 *
 * So you can use this to view changes before saving them to a preset.
 */
async function loadStorageWorking() {
  const value = await database.get<Partial<MantineTheme>>(DB_KEY);

  if (!value || Object.keys(value).length === 0) return DEFAULT_THEME;

  return value;
}

/**
 * This is the function to save the working theme.
 *
 * You can pass a partial theme object or a function that receives the previous theme and returns a new theme.
 */
async function saveWorkingPreset(
  value:
    | Partial<MantineTheme>
    | ((prev: Partial<MantineTheme>) => Partial<MantineTheme>)
) {
  if (typeof value !== "function") {
    await database.set(DB_KEY, value);
  }

  if (typeof value === "function") {
    const prev = await loadStorageWorking();
    const next = value(prev);
    await database.set(DB_KEY, next);
  }
}

function useQueryStorageWorking() {
  return useQuery({
    queryKey: [DB_KEY],
    queryFn: loadStorageWorking,
    placeholderData: keepPreviousData,
  });
}

function useMutationStorageWorking() {
  return useMutation({
    mutationKey: [DB_KEY],
    mutationFn: saveWorkingPreset,
    onSuccess: () => {
      queryClient.refetchQueries({
        queryKey: [DB_KEY],
      });
    },
    onError: (error) => {
      console.error("Error saving working theme to local storage:", error);
    },
  });
}

function useQueryWorkingThemeParsed() {
  const queryStorageWorking = useQueryStorageWorking();

  const theme = queryStorageWorking.data;

  const { data: themeFontFamily } = useFontsourceById(
    theme?.fontFamily && theme.fontFamily !== DEFAULT_THEME.fontFamily
      ? theme.fontFamily
      : undefined
  );

  const { data: themeFontFamilyMonospace } = useFontsourceById(
    theme?.fontFamilyMonospace &&
      theme.fontFamilyMonospace !== DEFAULT_THEME.fontFamilyMonospace
      ? theme.fontFamilyMonospace
      : undefined
  );

  const { data: themeHeadingsFontFamily } = useFontsourceById(
    theme?.headings?.fontFamily !== DEFAULT_THEME.headings.fontFamily
      ? theme?.headings?.fontFamily
      : undefined
  );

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
              fontFamily: `'${themeHeadingsFontFamily.family}', ${themeHeadingsFontFamily.category}`,
            },
          }
        : {}),
    };
  }, [themeFontFamily, themeFontFamilyMonospace, themeHeadingsFontFamily]);

  useInjectFontsourceSubset(themeFontFamily, "latin");
  useInjectFontsourceSubset(themeHeadingsFontFamily, "latin");
  useInjectFontsourceSubset(themeFontFamilyMonospace, "latin");

  const queryWorkingThemeParsed = useQuery({
    enabled: theme !== undefined,
    queryKey: [
      DB_KEY,
      theme,
      fontFamilies,
      themeFontFamily,
      themeHeadingsFontFamily,
      themeFontFamilyMonospace,
    ],
    queryFn: async () => {
      return createTheme(
        deepMerge({ ...DEFAULT_THEME }, { ...theme }, { ...fontFamilies })
      );
    },
    placeholderData: keepPreviousData,
  });

  return queryWorkingThemeParsed;
}

function useActivePresetWorking() {
  const { data: theme } = useQueryStorageWorking();

  const { data: presets } = storagePresets.useQueryStoragePresets();

  const isActivePresetDiffingFromWorking = useQuery({
    enabled: theme !== undefined && presets !== undefined,
    queryKey: [DB_KEY, theme, presets],
    placeholderData: keepPreviousData,
    queryFn: async (): Promise<{
      isDifferent: boolean;
      activePreset: Preset;
    }> => {
      if (!presets) {
        return { isDifferent: false, activePreset: defaultPreset };
      }

      const activePreset = presets.presets.find(
        (p) => p.id === presets.activeId
      );

      if (!activePreset) {
        return { isDifferent: false, activePreset: defaultPreset };
      }

      const workingTheme = await loadStorageWorking();

      const isDifferent = Object.keys(activePreset.theme).some((key) => {
        type KeyFromTheme = keyof MantineTheme;
        const typedKey = key as KeyFromTheme;

        const comparisonResult = isDeepDifferent(
          activePreset.theme[typedKey],
          workingTheme[typedKey]
        );

        return comparisonResult;
      });

      return { isDifferent, activePreset };
    },
  });

  return isActivePresetDiffingFromWorking;
}

function useCanDiscardChanges() {
  const queryStorageWorking = storageWorking.useQueryStorageWorking();

  const queryStoragePresets = storagePresets.useQueryStoragePresets();

  const queryCanDiscardChanges = useQuery({
    queryKey: [storageWorking.DB_KEY, queryStorageWorking, queryStoragePresets],
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
    queryFn: async () => {
      if (queryStorageWorking.data === undefined) {
        return false;
      }

      if (queryStoragePresets.data === undefined) {
        return false;
      }

      const activePreset = queryStoragePresets.data.presets.find(
        (p) => p.id === queryStoragePresets.data.activeId
      );

      if (!activePreset) {
        return false;
      }

      const comparisonResult = isDeepDifferent(
        activePreset.theme,
        queryStorageWorking.data
      );

      return comparisonResult;
    },
  });

  return { queryCanDiscardChanges };
}

export const storageWorking = {
  useQueryStorageWorking,
  useMutationStorageWorking,
  useQueryWorkingThemeParsed,
  useActivePresetWorking,
  useCanDiscardChanges,
  DB_KEY,
};
