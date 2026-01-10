/**
 * Features data
 * 
 * Feature list for the Features section.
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
  title: string;
  description: string;
  gradient: { from: string; to: string };
}

export const features: Feature[] = [
  {
    icon: IconPalette,
    title: "Visual Theme Editor",
    description:
      "Every Mantine token, visible and editable. Colors, typography, spacing, shadows, radii — all with live preview across 80+ components.",
    gradient: { from: "blue", to: "cyan" },
  },
  {
    icon: IconLayoutDashboard,
    title: "Drag-and-Drop Page Builder",
    description:
      "Build UI layouts without leaving the browser. 80+ Mantine components, 4500+ Tabler icons, and a visual canvas with real-time rendering.",
    gradient: { from: "violet", to: "grape" },
  },
  {
    icon: IconUsers,
    title: "Built for Teams",
    description:
      "Projects, roles (Owner, Editor, Viewer), and version history. Collaborate on design systems with granular permissions.",
    gradient: { from: "teal", to: "lime" },
  },
  {
    icon: IconCode,
    title: "Real JSON Output",
    description:
      "No translation layer. Export theme JSON that works directly with createTheme(). Pages export as clean component trees.",
    gradient: { from: "orange", to: "yellow" },
  },
  {
    icon: IconWand,
    title: "Inspector Panel",
    description:
      "Type-safe prop editing for every component. See changes instantly on the canvas without touching code.",
    gradient: { from: "pink", to: "red" },
  },
  {
    icon: IconHistory,
    title: "Version History",
    description:
      "Every change tracked. Restore previous versions, compare changes, and never lose work.",
    gradient: { from: "indigo", to: "blue" },
  },
];
