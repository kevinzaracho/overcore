import {
  DEFAULT_THEME as DEFAULT_THEME_ORIGINAL,
  MantineTheme as MantineThemeOriginal,
} from "@mantine/core";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { database } from "../database/database";
import { queryClient } from "../query/client";
import { presetGrow2on } from "./presets/grow2on";

export type MantineTheme = Omit<
  MantineThemeOriginal,
  "variantColorResolver" | "components"
>;

// ...existing code...
export const DEFAULT_THEME = (() => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variantColorResolver, components, ...theme } = DEFAULT_THEME_ORIGINAL;
  return theme;
})() as MantineTheme;

const DB_KEY = "storage-presets";

export interface Preset {
  id: string;
  name: string;
  theme: Partial<MantineTheme>;
}

interface StoragePresets {
  activeId: string;
  presets: Preset[];
}

const defaultPresetId = "DEFAULT_THEME" as const;

export const defaultPreset: Readonly<Preset> = {
  id: defaultPresetId,
  name: "Default Theme",
  theme: DEFAULT_THEME,
};

const defaultStorage: Readonly<StoragePresets> = {
  activeId: "DEFAULT_THEME",
  presets: [defaultPreset, presetGrow2on],
};

async function getStoragePresets() {
  const presetStorage =
    (await database.get<StoragePresets>(DB_KEY)) ?? defaultStorage;

  return presetStorage as StoragePresets;
}

async function savePresetToStorage(
  { preset, setActive }: { preset: Preset; setActive?: boolean } = {
    preset: defaultPreset,
  }
) {
  if (preset.id === defaultPreset.id) {
    throw new Error("Cannot overwrite default preset.");
  }

  const { ...storage } = await getStoragePresets();

  const existingIndex = storage.presets.findIndex((p) => p.id === preset.id);

  if (existingIndex !== -1) {
    storage.presets[existingIndex] = preset;
  } else {
    storage.presets.push(preset);
  }

  if (setActive) {
    storage.activeId = preset.id;
  }

  await database.set(DB_KEY, storage);

  return preset;
}

async function setActivePresetInStorage(presetId: string) {
  const { ...storage } = await getStoragePresets();

  const newStorage: StoragePresets = {
    ...storage,
    activeId: presetId,
  };

  await database.set(DB_KEY, newStorage);

  return newStorage;
}

async function deletePresetFromStorage(presetId: string) {
  // Prevent deleting the default preset
  if (presetId === defaultPreset.id) {
    throw new Error("Cannot delete the default preset.");
  }

  const storage = await getStoragePresets();

  const updatedPresets = storage.presets.filter(
    (preset) => preset.id !== presetId
  );

  // If no change, just return storage
  if (updatedPresets.length === storage.presets.length) {
    return storage;
  }

  let newActiveId = storage.activeId;
  let newPresets = updatedPresets;

  // If the deleted preset was active, reset to default
  if (storage.activeId === presetId) {
    newActiveId = defaultPreset.id;
  }

  // Ensure at least the default preset exists
  if (newPresets.length === 0) {
    newPresets = [defaultPreset];
    newActiveId = defaultPreset.id;
  }

  const newStorage: StoragePresets = {
    ...storage,
    presets: newPresets,
    activeId: newActiveId,
  };

  await database.set(DB_KEY, newStorage);

  return newStorage;
}

function useQueryStoragePresets() {
  return useQuery({
    queryKey: [DB_KEY],
    queryFn: getStoragePresets,
    placeholderData: keepPreviousData,
  });
}

function useMutationStoragePresets() {
  return useMutation({
    mutationKey: [DB_KEY],
    mutationFn: savePresetToStorage,
    onSuccess: () => {
      // Refetch the presets after saving
      queryClient.refetchQueries({
        queryKey: [DB_KEY],
      });

      queryClient.refetchQueries({
        queryKey: ["storage-working"],
      });
    },
  });
}

export const storagePresets = {
  useQueryStoragePresets,
  useMutationStoragePresets,
  deletePresetFromStorage,
  setActivePresetInStorage,
  DB_KEY,
};

/* export const storagePresets = {
  getStoragePresets,
  deletePresetFromStorage,
  savePresetToStorage,
}; */
