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
      "Edit every Mantine token visually. Colors, typography, spacing, shadows, radii — see changes instantly across 80+ real Mantine components.",
    gradient: { from: "blue", to: "cyan" },
  },
  {
    icon: IconLayoutDashboard,
    title: "Visual Page Builder",
    description:
      "Compose layouts using real Mantine components. Drag from 80+ components, use 4,500+ Tabler icons, and see your UI render in real time.",
    gradient: { from: "violet", to: "grape" },
  },
  {
    icon: IconWand,
    title: "Inspector Panel",
    description:
      "Edit component props visually with type-safe controls. Every prop matches Mantine's API — no invalid values, no guessing.",
    gradient: { from: "pink", to: "red" },
  },
  {
    icon: IconCode,
    title: "Real JSON Output",
    description:
      "Overcore is the source of truth. Export theme JSON compatible with createTheme() and pages as clean component trees. No translation layer.",
    gradient: { from: "orange", to: "yellow" },
  },
  {
    icon: IconUsers,
    title: "Built for Teams",
    description:
      "Projects, roles (Owner, Editor, Viewer), and shared workspaces. Collaborate on design systems without stepping on each other.",
    gradient: { from: "teal", to: "lime" },
  },
  {
    icon: IconHistory,
    title: "Version History",
    description:
      "Every change is tracked. Compare versions, restore previous states, and never lose work.",
    gradient: { from: "indigo", to: "blue" },
  },
];
