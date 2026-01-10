/**
 * Technologies data
 * 
 * Tech stack information for the Tech Stack section.
 */

import type { Icon } from "@tabler/icons-react";
import {
  IconBrandMantine,
  IconBrandNodejs,
  IconBrandPrisma,
  IconBrandReact,
  IconBrandTypescript,
  IconBrandVite,
} from "@tabler/icons-react";

export interface Technology {
  name: string;
  icon: Icon;
  url: string;
}

export const technologies: Technology[] = [
  {
    name: "React",
    icon: IconBrandReact,
    url: "https://react.dev",
  },
  {
    name: "Mantine",
    icon: IconBrandMantine,
    url: "https://mantine.dev",
  },
  {
    name: "Vite",
    icon: IconBrandVite,
    url: "https://vitejs.dev",
  },
  {
    name: "TypeScript",
    icon: IconBrandTypescript,
    url: "https://typescriptlang.org",
  },
  {
    name: "Node.js",
    icon: IconBrandNodejs,
    url: "https://nodejs.org",
  },
  {
    name: "Prisma",
    icon: IconBrandPrisma,
    url: "https://prisma.io",
  },
];
