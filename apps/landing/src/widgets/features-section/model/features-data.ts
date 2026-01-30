/**
 * Features data
 * 
 * Feature list for the Features section.
 * Uses translation keys for i18n support.
 */

import type { Icon } from "@tabler/icons-react";
import {
  IconPalette,
  IconLayoutDashboard,
  IconUsers,
  IconCode,
  IconWand,
  IconHistory,
} from "@tabler/icons-react";

export interface Feature {
  icon: Icon;
  titleKey: string;
  descriptionKey: string;
  gradient: { from: string; to: string };
}

export const features: Feature[] = [
  {
    icon: IconPalette,
    titleKey: "features.visualThemeEditor.title",
    descriptionKey: "features.visualThemeEditor.description",
    gradient: { from: "blue", to: "cyan" },
  },
  {
    icon: IconLayoutDashboard,
    titleKey: "features.visualPageBuilder.title",
    descriptionKey: "features.visualPageBuilder.description",
    gradient: { from: "violet", to: "grape" },
  },
  {
    icon: IconWand,
    titleKey: "features.inspectorPanel.title",
    descriptionKey: "features.inspectorPanel.description",
    gradient: { from: "pink", to: "red" },
  },
  {
    icon: IconCode,
    titleKey: "features.realJsonOutput.title",
    descriptionKey: "features.realJsonOutput.description",
    gradient: { from: "orange", to: "yellow" },
  },
  {
    icon: IconUsers,
    titleKey: "features.builtForTeams.title",
    descriptionKey: "features.builtForTeams.description",
    gradient: { from: "teal", to: "lime" },
  },
  {
    icon: IconHistory,
    titleKey: "features.versionHistory.title",
    descriptionKey: "features.versionHistory.description",
    gradient: { from: "indigo", to: "blue" },
  },
];
