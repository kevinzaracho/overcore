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
      "Stop context-switching between design tools and code. Overcore gives you a single source of truth that exports working Mantine code.",
    points: [
      "Export JSON that drops directly into createTheme()",
      "Props match Mantine docs exactly",
      "No broken exports or manual fixes",
    ],
  },
  {
    icon: IconBrush,
    title: "Design Engineers",
    description:
      "Visual control without leaving the real system.",
    points: [
      "Live preview across 80+ real Mantine components",
      "Type-safe prop editing",
      "What you see is exactly what ships",
    ],
  },
  {
    icon: IconRocket,
    title: "Agencies & Startups",
    description:
      "Ship consistent UI across products — fast.",
    points: [
      "Multiple themes per project",
      "Team roles and permissions",
      "Share live previews with clients instantly",
    ],
  },
];
