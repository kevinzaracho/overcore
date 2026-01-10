/**
 * Audiences data
 * 
 * Target audience information for the Audience section.
 */

import type { Icon } from "@tabler/icons-react";
import { IconCode, IconBrush, IconRocket } from "@tabler/icons-react";

export interface Audience {
  icon: Icon;
  title: string;
  description: string;
  points: string[];
}

export const audiences: Audience[] = [
  {
    icon: IconCode,
    title: "Frontend Developers",
    description:
      "Tired of context-switching between code and design. Want a single source of truth for Mantine themes that actually works.",
    points: [
      "Export real JSON that works with createTheme()",
      "No translation layer or broken exports",
      "Component props match Mantine docs exactly",
    ],
  },
  {
    icon: IconBrush,
    title: "Design Engineers",
    description:
      "Want visual control without leaving code. Need to see changes instantly without rebuilding.",
    points: [
      "Live preview across 80+ components",
      "Edit props visually with type-safe controls",
      "See exactly what will render in production",
    ],
  },
  {
    icon: IconRocket,
    title: "Agencies & Startups",
    description:
      "Need consistent UI across products, fast. Can't afford to manually sync design tokens.",
    points: [
      "Multiple themes per project",
      "Team collaboration with roles",
      "Share previews with clients instantly",
    ],
  },
];
