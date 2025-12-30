/**
 * Theme Templates
 *
 * Pre-built theme templates that users can select when creating a new theme.
 * Each template includes theme configuration compatible with Mantine's theme structure.
 */

import type { MantineThemeOverride } from "@mantine/core";

export interface ThemeTemplate {
  id: string;
  name: string;
  description: string;
  category: "default" | "modern" | "classic" | "vibrant" | "custom";
  icon: string; // Tabler icon name
  preview: {
    primaryColor: string;
    backgroundColor: string;
    textColor: string;
  };
  theme: MantineThemeOverride | null; // null means use DEFAULT_THEME
}

/**
 * Mantine Default - The official default theme
 */
const mantineDefaultTemplate: ThemeTemplate = {
  id: "mantine-default",
  name: "Mantine Default",
  description: "The official Mantine default theme with blue primary color",
  category: "default",
  icon: "IconPalette",
  preview: {
    primaryColor: "#228be6",
    backgroundColor: "#ffffff",
    textColor: "#212529",
  },
  theme: null, // Uses DEFAULT_THEME
};

/**
 * Ocean Breeze - Modern blue-green theme
 */
const oceanBreezeTemplate: ThemeTemplate = {
  id: "ocean-breeze",
  name: "Ocean Breeze",
  description: "Fresh and calming blue-cyan tones inspired by the sea",
  category: "modern",
  icon: "IconWaveSine",
  preview: {
    primaryColor: "#0ea5e9",
    backgroundColor: "#f0f9ff",
    textColor: "#0c4a6e",
  },
  theme: {
    primaryColor: "cyan",
    primaryShade: 6,
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      brand: [
        "#ecfeff",
        "#cffafe",
        "#a5f3fc",
        "#67e8f9",
        "#22d3ee",
        "#06b6d4",
        "#0891b2",
        "#0e7490",
        "#155e75",
        "#164e63",
      ],
    },
    fontFamily: "inter",
    headings: {
      fontFamily: "inter",
      fontWeight: "700",
    },
  },
};

/**
 * Midnight Purple - Dark elegant theme
 */
const midnightPurpleTemplate: ThemeTemplate = {
  id: "midnight-purple",
  name: "Midnight Purple",
  description: "Elegant dark theme with purple accents for a sophisticated look",
  category: "modern",
  icon: "IconMoon",
  preview: {
    primaryColor: "#a855f7",
    backgroundColor: "#1e1b4b",
    textColor: "#e9d5ff",
  },
  theme: {
    primaryColor: "violet",
    primaryShade: 6,
    defaultRadius: "lg",
    cursorType: "pointer",
    colors: {
      brand: [
        "#faf5ff",
        "#f3e8ff",
        "#e9d5ff",
        "#d8b4fe",
        "#c084fc",
        "#a855f7",
        "#9333ea",
        "#7c3aed",
        "#6d28d9",
        "#5b21b6",
      ],
    },
    fontFamily: "dm-sans",
    headings: {
      fontFamily: "dm-sans",
      fontWeight: "600",
    },
    shadows: {
      xs: "0 1px 2px rgba(139, 92, 246, 0.05)",
      sm: "0 1px 3px rgba(139, 92, 246, 0.1)",
      md: "0 4px 6px rgba(139, 92, 246, 0.1)",
      lg: "0 10px 15px rgba(139, 92, 246, 0.1)",
      xl: "0 20px 25px rgba(139, 92, 246, 0.1)",
    },
  },
};

/**
 * Emerald Forest - Green nature theme
 */
const emeraldForestTemplate: ThemeTemplate = {
  id: "emerald-forest",
  name: "Emerald Forest",
  description: "Natural green tones for a fresh, eco-friendly aesthetic",
  category: "modern",
  icon: "IconLeaf",
  preview: {
    primaryColor: "#10b981",
    backgroundColor: "#ecfdf5",
    textColor: "#064e3b",
  },
  theme: {
    primaryColor: "green",
    primaryShade: 6,
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      brand: [
        "#ecfdf5",
        "#d1fae5",
        "#a7f3d0",
        "#6ee7b7",
        "#34d399",
        "#10b981",
        "#059669",
        "#047857",
        "#065f46",
        "#064e3b",
      ],
    },
    fontFamily: "nunito",
    headings: {
      fontFamily: "nunito",
      fontWeight: "700",
    },
  },
};

/**
 * Sunset Glow - Warm orange-red theme
 */
const sunsetGlowTemplate: ThemeTemplate = {
  id: "sunset-glow",
  name: "Sunset Glow",
  description: "Warm and inviting tones inspired by golden hour sunsets",
  category: "vibrant",
  icon: "IconSunset",
  preview: {
    primaryColor: "#f97316",
    backgroundColor: "#fff7ed",
    textColor: "#7c2d12",
  },
  theme: {
    primaryColor: "orange",
    primaryShade: 6,
    defaultRadius: "lg",
    cursorType: "pointer",
    colors: {
      brand: [
        "#fff7ed",
        "#ffedd5",
        "#fed7aa",
        "#fdba74",
        "#fb923c",
        "#f97316",
        "#ea580c",
        "#c2410c",
        "#9a3412",
        "#7c2d12",
      ],
    },
    fontFamily: "poppins",
    headings: {
      fontFamily: "poppins",
      fontWeight: "700",
    },
  },
};

/**
 * Rose Garden - Pink romantic theme
 */
const roseGardenTemplate: ThemeTemplate = {
  id: "rose-garden",
  name: "Rose Garden",
  description: "Soft pink tones for a gentle, romantic feel",
  category: "vibrant",
  icon: "IconFlower",
  preview: {
    primaryColor: "#ec4899",
    backgroundColor: "#fdf2f8",
    textColor: "#831843",
  },
  theme: {
    primaryColor: "pink",
    primaryShade: 6,
    defaultRadius: "xl",
    cursorType: "pointer",
    colors: {
      brand: [
        "#fdf2f8",
        "#fce7f3",
        "#fbcfe8",
        "#f9a8d4",
        "#f472b6",
        "#ec4899",
        "#db2777",
        "#be185d",
        "#9d174d",
        "#831843",
      ],
    },
    fontFamily: "quicksand",
    headings: {
      fontFamily: "quicksand",
      fontWeight: "600",
    },
  },
};

/**
 * Corporate Blue - Professional business theme
 */
const corporateBlueTemplate: ThemeTemplate = {
  id: "corporate-blue",
  name: "Corporate Blue",
  description: "Clean and professional look perfect for business applications",
  category: "classic",
  icon: "IconBuilding",
  preview: {
    primaryColor: "#2563eb",
    backgroundColor: "#f8fafc",
    textColor: "#1e3a5f",
  },
  theme: {
    primaryColor: "blue",
    primaryShade: 6,
    defaultRadius: "sm",
    cursorType: "pointer",
    colors: {
      brand: [
        "#eff6ff",
        "#dbeafe",
        "#bfdbfe",
        "#93c5fd",
        "#60a5fa",
        "#3b82f6",
        "#2563eb",
        "#1d4ed8",
        "#1e40af",
        "#1e3a8a",
      ],
    },
    fontFamily: "roboto",
    headings: {
      fontFamily: "roboto",
      fontWeight: "600",
    },
    shadows: {
      xs: "0 1px 2px rgba(0, 0, 0, 0.05)",
      sm: "0 1px 3px rgba(0, 0, 0, 0.1)",
      md: "0 4px 6px rgba(0, 0, 0, 0.07)",
      lg: "0 10px 15px rgba(0, 0, 0, 0.07)",
      xl: "0 20px 25px rgba(0, 0, 0, 0.07)",
    },
  },
};

/**
 * Slate Minimal - Clean minimalist theme
 */
const slateMinimalTemplate: ThemeTemplate = {
  id: "slate-minimal",
  name: "Slate Minimal",
  description: "Minimalist gray tones for a clean, distraction-free interface",
  category: "classic",
  icon: "IconLayoutGrid",
  preview: {
    primaryColor: "#475569",
    backgroundColor: "#f8fafc",
    textColor: "#1e293b",
  },
  theme: {
    primaryColor: "gray",
    primaryShade: 7,
    defaultRadius: "sm",
    cursorType: "pointer",
    colors: {
      brand: [
        "#f8fafc",
        "#f1f5f9",
        "#e2e8f0",
        "#cbd5e1",
        "#94a3b8",
        "#64748b",
        "#475569",
        "#334155",
        "#1e293b",
        "#0f172a",
      ],
    },
    fontFamily: "inter",
    headings: {
      fontFamily: "inter",
      fontWeight: "500",
    },
  },
};

/**
 * Candy Pop - Fun and playful theme
 */
const candyPopTemplate: ThemeTemplate = {
  id: "candy-pop",
  name: "Candy Pop",
  description: "Fun, playful colors with rounded corners for a friendly feel",
  category: "vibrant",
  icon: "IconCandy",
  preview: {
    primaryColor: "#8b5cf6",
    backgroundColor: "#faf5ff",
    textColor: "#4c1d95",
  },
  theme: {
    primaryColor: "grape",
    primaryShade: 5,
    defaultRadius: "xl",
    cursorType: "pointer",
    colors: {
      brand: [
        "#faf5ff",
        "#f3e8ff",
        "#e9d5ff",
        "#d8b4fe",
        "#c084fc",
        "#a855f7",
        "#8b5cf6",
        "#7c3aed",
        "#6d28d9",
        "#5b21b6",
      ],
    },
    fontFamily: "nunito",
    headings: {
      fontFamily: "nunito",
      fontWeight: "800",
    },
    spacing: {
      xs: "0.5rem",
      sm: "0.75rem",
      md: "1rem",
      lg: "1.5rem",
      xl: "2rem",
    },
  },
};

/**
 * Terracotta - Earthy warm theme
 */
const terracottaTemplate: ThemeTemplate = {
  id: "terracotta",
  name: "Terracotta",
  description: "Warm earthy tones inspired by natural clay and desert landscapes",
  category: "classic",
  icon: "IconPlant",
  preview: {
    primaryColor: "#c2410c",
    backgroundColor: "#fef3c7",
    textColor: "#78350f",
  },
  theme: {
    primaryColor: "orange",
    primaryShade: 8,
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      brand: [
        "#fef3c7",
        "#fde68a",
        "#fcd34d",
        "#fbbf24",
        "#f59e0b",
        "#d97706",
        "#b45309",
        "#92400e",
        "#78350f",
        "#451a03",
      ],
      terracotta: [
        "#fff7ed",
        "#ffedd5",
        "#fed7aa",
        "#fdba74",
        "#fb923c",
        "#f97316",
        "#ea580c",
        "#c2410c",
        "#9a3412",
        "#7c2d12",
      ],
    },
    fontFamily: "merriweather",
    headings: {
      fontFamily: "merriweather",
      fontWeight: "600",
    },
  },
};

/**
 * Arctic - Cool icy theme
 */
const arcticTemplate: ThemeTemplate = {
  id: "arctic",
  name: "Arctic",
  description: "Cool icy blues for a crisp, refreshing look",
  category: "modern",
  icon: "IconSnowflake",
  preview: {
    primaryColor: "#0284c7",
    backgroundColor: "#f0f9ff",
    textColor: "#075985",
  },
  theme: {
    primaryColor: "blue",
    primaryShade: 5,
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      brand: [
        "#f0f9ff",
        "#e0f2fe",
        "#bae6fd",
        "#7dd3fc",
        "#38bdf8",
        "#0ea5e9",
        "#0284c7",
        "#0369a1",
        "#075985",
        "#0c4a6e",
      ],
    },
    fontFamily: "open-sans",
    headings: {
      fontFamily: "open-sans",
      fontWeight: "600",
    },
  },
};

/**
 * Custom Theme - Start from scratch
 */
const customThemeTemplate: ThemeTemplate = {
  id: "custom",
  name: "Custom Theme",
  description: "Start with Mantine defaults and import your own JSON configuration",
  category: "custom",
  icon: "IconCode",
  preview: {
    primaryColor: "#868e96",
    backgroundColor: "#f8f9fa",
    textColor: "#495057",
  },
  theme: null, // Will use JSON editor
};

/**
 * All available theme templates
 * Order: Mantine Default first, then themed templates, Custom last
 */
export const themeTemplates: ThemeTemplate[] = [
  mantineDefaultTemplate,
  oceanBreezeTemplate,
  midnightPurpleTemplate,
  emeraldForestTemplate,
  corporateBlueTemplate,
  slateMinimalTemplate,
  arcticTemplate,
  sunsetGlowTemplate,
  roseGardenTemplate,
  candyPopTemplate,
  terracottaTemplate,
  customThemeTemplate,
];

/**
 * Get a template by ID
 */
export function getThemeTemplateById(id: string): ThemeTemplate | undefined {
  return themeTemplates.find((t) => t.id === id);
}

/**
 * Get templates by category
 */
export function getThemeTemplatesByCategory(
  category: ThemeTemplate["category"]
): ThemeTemplate[] {
  return themeTemplates.filter((t) => t.category === category);
}
