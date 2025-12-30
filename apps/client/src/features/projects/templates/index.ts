/**
 * Theme Templates
 *
 * Pre-built theme templates that users can select when creating a new theme.
 * Each template includes theme configuration compatible with Mantine's theme structure.
 *
 * IMPORTANT: All colors use original Mantine color names with exactly 10 shades (0-9).
 * Colors go from lightest (0) to darkest (9).
 *
 * Mantine default colors: dark, gray, red, pink, grape, violet, indigo, blue, cyan, teal, green, lime, yellow, orange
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
 * Ocean Breeze - Based on NORD THEME
 * Arctic, north-bluish color palette - https://nordtheme.com
 * Polar Night + Snow Storm + Frost colors
 */
const oceanBreezeTemplate: ThemeTemplate = {
  id: "ocean-breeze",
  name: "Ocean Breeze",
  description: "Arctic north-bluish tones inspired by Nord Theme",
  category: "modern",
  icon: "IconWaveSine",
  preview: {
    primaryColor: "#88C0D0",
    backgroundColor: "#ECEFF4",
    textColor: "#2E3440",
  },
  theme: {
    primaryColor: "cyan",
    primaryShade: { light: 5, dark: 6 },
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      // Nord Frost - Primary arctic blues
      cyan: [
        "#ECEFF4",
        "#E5E9F0",
        "#D8DEE9",
        "#B8C5D6",
        "#9BB3C9",
        "#88C0D0",
        "#81A1C1",
        "#5E81AC",
        "#4C6A91",
        "#3B5378",
      ],
      // Nord Aurora Greens - Teal/Green accent
      teal: [
        "#E8F5E9",
        "#D4EDDA",
        "#C3E6CB",
        "#B5DFC0",
        "#A8D8B4",
        "#A3BE8C",
        "#8FAD78",
        "#7A9C64",
        "#668B50",
        "#527A3C",
      ],
      // Nord Blue accent
      blue: [
        "#E8F4FC",
        "#D1E9F9",
        "#B3D9F5",
        "#8FBCBB",
        "#7EB1B0",
        "#6DA6A5",
        "#5E9B9A",
        "#4F908F",
        "#408584",
        "#317A79",
      ],
      // Nord Polar Night - Dark grays
      dark: [
        "#D8DEE9",
        "#C4CCD9",
        "#9DA7B8",
        "#6D7A8F",
        "#4C566A",
        "#434C5E",
        "#3B4252",
        "#2E3440",
        "#272C38",
        "#20242E",
      ],
      // Nord Snow Storm - Light grays
      gray: [
        "#ECEFF4",
        "#E5E9F0",
        "#D8DEE9",
        "#C4CCD9",
        "#AFB8C6",
        "#9AA3B3",
        "#858E9F",
        "#70798C",
        "#5B6478",
        "#464F65",
      ],
      // Nord Aurora Red
      red: [
        "#FCEAEA",
        "#F7D4D4",
        "#F0B3B5",
        "#E89396",
        "#E07377",
        "#BF616A",
        "#A8545C",
        "#91474E",
        "#7A3A40",
        "#632D32",
      ],
      // Nord Aurora Orange
      orange: [
        "#FCF0E8",
        "#F7E1D1",
        "#F0CBB0",
        "#E8B58F",
        "#E09F6E",
        "#D08770",
        "#B87560",
        "#A06350",
        "#885140",
        "#703F30",
      ],
      // Nord Aurora Yellow
      yellow: [
        "#FDF8E8",
        "#FAF0D1",
        "#F5E4AF",
        "#F0D88D",
        "#EBCB6B",
        "#EBCB8B",
        "#D4B67D",
        "#BDA16F",
        "#A68C61",
        "#8F7753",
      ],
      // Nord Aurora Green
      green: [
        "#F0F7EE",
        "#E1EFDC",
        "#CCE3C4",
        "#B7D7AC",
        "#A3CB94",
        "#A3BE8C",
        "#8FAD78",
        "#7B9C64",
        "#678B50",
        "#537A3C",
      ],
      // Nord Aurora Purple
      violet: [
        "#F5EEF5",
        "#EBDCEB",
        "#DCC4DC",
        "#CDABCD",
        "#BE93BE",
        "#B48EAD",
        "#9E7C98",
        "#886A83",
        "#72586E",
        "#5C4659",
      ],
      // Nord Aurora Pink
      pink: [
        "#F8EEF2",
        "#F0DCE5",
        "#E5C4D2",
        "#DAACBF",
        "#CF94AC",
        "#BF7C99",
        "#A86B85",
        "#915A71",
        "#7A495D",
        "#633849",
      ],
      // Nord Indigo/Deep Blue
      indigo: [
        "#EEF2F8",
        "#DCE5F0",
        "#C4D2E5",
        "#ACBFDA",
        "#94ACCF",
        "#7C99BF",
        "#6B85A8",
        "#5A7191",
        "#495D7A",
        "#384963",
      ],
      // Nord Grape/Mauve
      grape: [
        "#F3EEF5",
        "#E7DCEB",
        "#D6C4DC",
        "#C5ABCD",
        "#B493BE",
        "#A37BAE",
        "#8E6B98",
        "#795B82",
        "#644B6C",
        "#4F3B56",
      ],
      // Nord Lime (derived from green)
      lime: [
        "#F4F8EE",
        "#E9F0DC",
        "#DAE5C4",
        "#CBDAAC",
        "#BCCF94",
        "#ADC47C",
        "#98B36B",
        "#83A25A",
        "#6E9149",
        "#598038",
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
 * Midnight Purple - Based on DRACULA THEME
 * Dark elegant theme - https://draculatheme.com
 * Background #282A36, Purple #BD93F9, Pink #FF79C6, Cyan #8BE9FD
 */
const midnightPurpleTemplate: ThemeTemplate = {
  id: "midnight-purple",
  name: "Midnight Purple",
  description: "Elegant dark theme inspired by Dracula with purple accents",
  category: "modern",
  icon: "IconMoon",
  preview: {
    primaryColor: "#BD93F9",
    backgroundColor: "#282A36",
    textColor: "#F8F8F2",
  },
  theme: {
    primaryColor: "violet",
    primaryShade: { light: 5, dark: 6 },
    defaultRadius: "lg",
    cursorType: "pointer",
    colors: {
      // Dracula Purple - Primary
      violet: [
        "#F5F0FF",
        "#EBE0FF",
        "#DBC8FF",
        "#CCAFFF",
        "#BD97F9",
        "#BD93F9",
        "#A77BDB",
        "#9163BD",
        "#7B4B9F",
        "#653381",
      ],
      // Dracula Pink
      pink: [
        "#FFF0F7",
        "#FFE0EF",
        "#FFC8E3",
        "#FFAFD7",
        "#FF97CB",
        "#FF79C6",
        "#E066AD",
        "#C15394",
        "#A2407B",
        "#832D62",
      ],
      // Dracula Cyan
      cyan: [
        "#F0FDFF",
        "#E0FBFF",
        "#C8F7FF",
        "#AFF3FF",
        "#97EFFD",
        "#8BE9FD",
        "#72D0E4",
        "#59B7CB",
        "#409EB2",
        "#278599",
      ],
      // Dracula Green
      green: [
        "#F0FFF5",
        "#E0FFEB",
        "#C8FFD9",
        "#AFFFC7",
        "#78FFB0",
        "#50FA7B",
        "#44D668",
        "#38B255",
        "#2C8E42",
        "#206A2F",
      ],
      // Dracula Yellow
      yellow: [
        "#FFFFF0",
        "#FFFFE0",
        "#FFFFC8",
        "#FFFFAF",
        "#F9FC97",
        "#F1FA8C",
        "#D4D773",
        "#B7B45A",
        "#9A9141",
        "#7D6E28",
      ],
      // Dracula Orange
      orange: [
        "#FFF8F0",
        "#FFF0E0",
        "#FFE4C8",
        "#FFD8AF",
        "#FFCC97",
        "#FFB86C",
        "#E0A05A",
        "#C18848",
        "#A27036",
        "#835824",
      ],
      // Dracula Red
      red: [
        "#FFF0F0",
        "#FFE0E0",
        "#FFC8C8",
        "#FFAFAF",
        "#FF8282",
        "#FF5555",
        "#E04848",
        "#C13B3B",
        "#A22E2E",
        "#832121",
      ],
      // Dracula Background grays
      dark: [
        "#F8F8F2",
        "#E8E8DC",
        "#BEBEB0",
        "#949484",
        "#6272A4",
        "#44475A",
        "#3A3C4A",
        "#282A36",
        "#21222C",
        "#191A21",
      ],
      // Dracula Comment/Selection
      gray: [
        "#F8F8F2",
        "#E0E0D8",
        "#C8C8C0",
        "#B0B0A8",
        "#989890",
        "#808078",
        "#6272A4",
        "#565970",
        "#44475A",
        "#383A48",
      ],
      // Dracula Blue (Comment color based)
      blue: [
        "#F0F2FF",
        "#E0E4FF",
        "#C8CEFF",
        "#AFB8FF",
        "#97A2FC",
        "#6272A4",
        "#566498",
        "#4A568C",
        "#3E4880",
        "#323A74",
      ],
      // Dracula Indigo
      indigo: [
        "#F2F0FF",
        "#E4E0FF",
        "#CEC8FF",
        "#B8AFFF",
        "#A297FC",
        "#8A7FE8",
        "#7267D4",
        "#5A4FC0",
        "#4237AC",
        "#2A1F98",
      ],
      // Dracula Grape
      grape: [
        "#F8F0FC",
        "#F0E0F8",
        "#E4C8F0",
        "#D8AFE8",
        "#CC97E0",
        "#C07FD8",
        "#A867C0",
        "#904FA8",
        "#783790",
        "#601F78",
      ],
      // Dracula Teal
      teal: [
        "#F0FFFA",
        "#E0FFF5",
        "#C8FFEB",
        "#AFFFE1",
        "#78F0C8",
        "#50E0AF",
        "#44C496",
        "#38A87D",
        "#2C8C64",
        "#20704B",
      ],
      // Dracula Lime
      lime: [
        "#F8FFF0",
        "#F0FFE0",
        "#E4FFC8",
        "#D8FFAF",
        "#C8F897",
        "#B8F07F",
        "#9CD867",
        "#80C04F",
        "#64A837",
        "#48901F",
      ],
    },
    fontFamily: "dm-sans",
    headings: {
      fontFamily: "dm-sans",
      fontWeight: "600",
    },
    shadows: {
      xs: "0 1px 2px rgba(189, 147, 249, 0.08)",
      sm: "0 1px 3px rgba(189, 147, 249, 0.12)",
      md: "0 4px 6px rgba(189, 147, 249, 0.12)",
      lg: "0 10px 15px rgba(189, 147, 249, 0.12)",
      xl: "0 20px 25px rgba(189, 147, 249, 0.12)",
    },
  },
};

/**
 * Emerald Forest - Based on CATPPUCCIN MOCHA
 * Soothing pastel theme - https://catppuccin.com
 * Green #A6E3A1, Teal #94E2D5, Base #1E1E2E
 */
const emeraldForestTemplate: ThemeTemplate = {
  id: "emerald-forest",
  name: "Emerald Forest",
  description: "Natural pastel greens inspired by Catppuccin Mocha",
  category: "modern",
  icon: "IconLeaf",
  preview: {
    primaryColor: "#A6E3A1",
    backgroundColor: "#1E1E2E",
    textColor: "#CDD6F4",
  },
  theme: {
    primaryColor: "teal",
    primaryShade: { light: 5, dark: 6 },
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      // Catppuccin Teal - Primary
      teal: [
        "#E8FAF7",
        "#D1F5EF",
        "#B3EDE4",
        "#94E2D5",
        "#7DD8C8",
        "#66CEBB",
        "#50C4AE",
        "#3ABA9F",
        "#2DAA8F",
        "#209A7F",
      ],
      // Catppuccin Green
      green: [
        "#EEF9ED",
        "#DCF3DB",
        "#C6EABC",
        "#A6E3A1",
        "#96D991",
        "#86CF81",
        "#76C571",
        "#66BB61",
        "#56AB51",
        "#469B41",
      ],
      // Catppuccin Sky
      cyan: [
        "#EDF9FB",
        "#DBF3F7",
        "#BCE9F0",
        "#9DDFE9",
        "#89DCEB",
        "#75D2E1",
        "#61C8D7",
        "#4DBECD",
        "#39B4C3",
        "#25AAB9",
      ],
      // Catppuccin Blue
      blue: [
        "#EDF3FD",
        "#DBE7FB",
        "#BCD5F8",
        "#9DC3F5",
        "#89B4FA",
        "#75A5F5",
        "#6196F0",
        "#4D87EB",
        "#3978E6",
        "#2569E1",
      ],
      // Catppuccin Sapphire
      indigo: [
        "#ECFAFC",
        "#D9F5F9",
        "#ADEAF3",
        "#81DFED",
        "#74C7EC",
        "#67AFE3",
        "#5A97DA",
        "#4D7FD1",
        "#4067C8",
        "#334FBF",
      ],
      // Catppuccin Lavender
      violet: [
        "#F4F3FD",
        "#E9E7FB",
        "#D4D0F8",
        "#BFB9F5",
        "#B4BEFE",
        "#A9B3F9",
        "#9EA8F4",
        "#939DEF",
        "#8892EA",
        "#7D87E5",
      ],
      // Catppuccin Mauve
      grape: [
        "#F8F2FD",
        "#F1E5FB",
        "#E3C8F7",
        "#D5ABF3",
        "#CBA6F7",
        "#C19BED",
        "#B790E3",
        "#AD85D9",
        "#A37ACF",
        "#996FC5",
      ],
      // Catppuccin Pink
      pink: [
        "#FDF2F9",
        "#FBE5F3",
        "#F7C8E7",
        "#F5C2E7",
        "#EBB2DD",
        "#E1A2D3",
        "#D792C9",
        "#CD82BF",
        "#C372B5",
        "#B962AB",
      ],
      // Catppuccin Red
      red: [
        "#FDF1F3",
        "#FBE3E7",
        "#F7C4CC",
        "#F3A5B1",
        "#F38BA8",
        "#E97B98",
        "#DF6B88",
        "#D55B78",
        "#CB4B68",
        "#C13B58",
      ],
      // Catppuccin Maroon
      orange: [
        "#FDF3F4",
        "#FAEAE6",
        "#F5D1C9",
        "#F0B8AC",
        "#EBA0AC",
        "#E1909C",
        "#D7808C",
        "#CD707C",
        "#C3606C",
        "#B9505C",
      ],
      // Catppuccin Peach
      yellow: [
        "#FEF5F0",
        "#FDEBE1",
        "#FBD5C0",
        "#FABF9F",
        "#FAB387",
        "#F0A377",
        "#E69367",
        "#DC8357",
        "#D27347",
        "#C86337",
      ],
      // Catppuccin Surface colors (dark)
      dark: [
        "#CDD6F4",
        "#BAC2DE",
        "#A6ADC8",
        "#9399B2",
        "#7F849C",
        "#6C7086",
        "#585B70",
        "#45475A",
        "#313244",
        "#1E1E2E",
      ],
      // Catppuccin Overlay (gray)
      gray: [
        "#CDD6F4",
        "#BAC2DE",
        "#A6ADC8",
        "#9399B2",
        "#7F849C",
        "#6C7086",
        "#585B70",
        "#45475A",
        "#313244",
        "#1E1E2E",
      ],
      // Catppuccin Lime (derived)
      lime: [
        "#F4FAE8",
        "#E9F5D1",
        "#D8EDAF",
        "#C7E58D",
        "#B6DD6B",
        "#A5D549",
        "#94CD27",
        "#83C520",
        "#72BD19",
        "#61B512",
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
 * Sunset Glow - Based on SOLARIZED
 * Classic warm theme by Ethan Schoonover - https://ethanschoonover.com/solarized
 * Orange #CB4B16, Yellow #B58900, Base #FDF6E3
 */
const sunsetGlowTemplate: ThemeTemplate = {
  id: "sunset-glow",
  name: "Sunset Glow",
  description: "Warm and inviting tones inspired by Solarized",
  category: "vibrant",
  icon: "IconSunset",
  preview: {
    primaryColor: "#CB4B16",
    backgroundColor: "#FDF6E3",
    textColor: "#657B83",
  },
  theme: {
    primaryColor: "orange",
    primaryShade: { light: 5, dark: 7 },
    defaultRadius: "lg",
    cursorType: "pointer",
    colors: {
      // Solarized Orange - Primary
      orange: [
        "#FEF4ED",
        "#FDE9DB",
        "#FBCEB0",
        "#F9B385",
        "#E89565",
        "#CB4B16",
        "#B84414",
        "#A53D12",
        "#923610",
        "#7F2F0E",
      ],
      // Solarized Yellow
      yellow: [
        "#FDF8E3",
        "#FCF1C7",
        "#F8E594",
        "#F4D961",
        "#D4B517",
        "#B58900",
        "#A27B00",
        "#8F6D00",
        "#7C5F00",
        "#695100",
      ],
      // Solarized Red
      red: [
        "#FDF0EF",
        "#FBE1DF",
        "#F5B8B4",
        "#EF8F89",
        "#E56660",
        "#DC322F",
        "#C62D2A",
        "#B02825",
        "#9A2320",
        "#841E1B",
      ],
      // Solarized Magenta
      pink: [
        "#FCF0F5",
        "#F9E1EB",
        "#F0B8CF",
        "#E78FB3",
        "#DE6697",
        "#D33682",
        "#BE3175",
        "#A92C68",
        "#94275B",
        "#7F224E",
      ],
      // Solarized Violet
      violet: [
        "#F5F0FA",
        "#EBE1F5",
        "#D1B8E6",
        "#B78FD7",
        "#8A6BBF",
        "#6C71C4",
        "#6166B0",
        "#565B9C",
        "#4B5088",
        "#404574",
      ],
      // Solarized Blue
      blue: [
        "#EDF5FA",
        "#DBEBF5",
        "#B0D3E8",
        "#85BBDB",
        "#5AA3CE",
        "#268BD2",
        "#227DBD",
        "#1E6FA8",
        "#1A6193",
        "#16537E",
      ],
      // Solarized Cyan
      cyan: [
        "#E8F8F8",
        "#D1F1F1",
        "#A0DFDF",
        "#6FCDCD",
        "#4DBDBD",
        "#2AA198",
        "#269189",
        "#22817A",
        "#1E716B",
        "#1A615C",
      ],
      // Solarized Green
      green: [
        "#F0F7ED",
        "#E1EFDB",
        "#BDDBB0",
        "#99C785",
        "#A2BC47",
        "#859900",
        "#788A00",
        "#6B7B00",
        "#5E6C00",
        "#515D00",
      ],
      // Solarized Teal (derived from cyan)
      teal: [
        "#E8F7F6",
        "#D1EFED",
        "#A0DBD7",
        "#6FC7C1",
        "#4DB5AD",
        "#2AA399",
        "#269389",
        "#228379",
        "#1E7369",
        "#1A6359",
      ],
      // Solarized Base tones (light background)
      gray: [
        "#FDF6E3",
        "#EEE8D5",
        "#DDD6C3",
        "#CCC4B1",
        "#B0A890",
        "#93A1A1",
        "#839496",
        "#657B83",
        "#586E75",
        "#073642",
      ],
      // Solarized Dark tones
      dark: [
        "#93A1A1",
        "#839496",
        "#657B83",
        "#586E75",
        "#073642",
        "#063440",
        "#052F3A",
        "#042A34",
        "#03252E",
        "#002B36",
      ],
      // Solarized Indigo (derived)
      indigo: [
        "#F0F0FA",
        "#E1E1F5",
        "#B8B8E6",
        "#8F8FD7",
        "#7373C8",
        "#5757B9",
        "#4E4EA6",
        "#454593",
        "#3C3C80",
        "#33336D",
      ],
      // Solarized Grape (derived from violet)
      grape: [
        "#F7F0FA",
        "#EFE1F5",
        "#DBB8E6",
        "#C78FD7",
        "#B373C8",
        "#9F57B9",
        "#8F4EA6",
        "#7F4593",
        "#6F3C80",
        "#5F336D",
      ],
      // Solarized Lime (derived from green)
      lime: [
        "#F5F8E8",
        "#EBF1D1",
        "#D5E5A0",
        "#BFD96F",
        "#B0CF4D",
        "#A1C52B",
        "#91B126",
        "#819D21",
        "#71891C",
        "#617517",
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
 * Rose Garden - Based on TOKYO NIGHT
 * Popular VS Code theme - Pink/Magenta focus
 * Magenta #BB9AF7, Pink #F7768E, Background #1A1B26
 */
const roseGardenTemplate: ThemeTemplate = {
  id: "rose-garden",
  name: "Rose Garden",
  description: "Soft romantic tones inspired by Tokyo Night",
  category: "vibrant",
  icon: "IconFlower",
  preview: {
    primaryColor: "#F7768E",
    backgroundColor: "#1A1B26",
    textColor: "#C0CAF5",
  },
  theme: {
    primaryColor: "pink",
    primaryShade: { light: 5, dark: 6 },
    defaultRadius: "xl",
    cursorType: "pointer",
    colors: {
      // Tokyo Night Pink/Red - Primary
      pink: [
        "#FEF0F2",
        "#FDE1E5",
        "#FBC0C8",
        "#F99FAB",
        "#F7768E",
        "#E5657D",
        "#D3546C",
        "#C1435B",
        "#AF324A",
        "#9D2139",
      ],
      // Tokyo Night Magenta/Purple
      grape: [
        "#F8F2FD",
        "#F1E5FB",
        "#E2C8F7",
        "#D3ABF3",
        "#C48EEF",
        "#BB9AF7",
        "#A889E0",
        "#9578C9",
        "#8267B2",
        "#6F569B",
      ],
      // Tokyo Night Violet
      violet: [
        "#F3F0FF",
        "#E7E1FF",
        "#CFC3FF",
        "#B7A5FF",
        "#9F87FF",
        "#9D7CD8",
        "#8A6BC2",
        "#775AAC",
        "#644996",
        "#513880",
      ],
      // Tokyo Night Blue
      blue: [
        "#EDF4FD",
        "#DBE9FB",
        "#B4D0F7",
        "#8DB7F3",
        "#7AA2F7",
        "#6891E0",
        "#5680C9",
        "#446FB2",
        "#325E9B",
        "#204D84",
      ],
      // Tokyo Night Cyan
      cyan: [
        "#E8FBFC",
        "#D1F7F9",
        "#A0ECF0",
        "#6FE1E7",
        "#73DACA",
        "#66C4B5",
        "#59AEA0",
        "#4C988B",
        "#3F8276",
        "#326C61",
      ],
      // Tokyo Night Teal
      teal: [
        "#E8FAF7",
        "#D1F5EF",
        "#A0E8DD",
        "#6FDBCB",
        "#2AC3B0",
        "#1ABC9C",
        "#18A68A",
        "#169078",
        "#147A66",
        "#126454",
      ],
      // Tokyo Night Green
      green: [
        "#F0F9EE",
        "#E1F3DD",
        "#C0E5B6",
        "#9FD78F",
        "#9ECE6A",
        "#8CB85E",
        "#7AA252",
        "#688C46",
        "#56763A",
        "#44602E",
      ],
      // Tokyo Night Yellow
      yellow: [
        "#FEFAE8",
        "#FDF5D1",
        "#FBE9A0",
        "#F9DD6F",
        "#E0AF68",
        "#C99D5E",
        "#B28B54",
        "#9B794A",
        "#846740",
        "#6D5536",
      ],
      // Tokyo Night Orange
      orange: [
        "#FEF4EA",
        "#FDE9D5",
        "#FACFA6",
        "#F7B577",
        "#FF9E64",
        "#E88E5A",
        "#D17E50",
        "#BA6E46",
        "#A35E3C",
        "#8C4E32",
      ],
      // Tokyo Night Red
      red: [
        "#FEF0EF",
        "#FDE1DF",
        "#FBC0BC",
        "#F99F99",
        "#F77676",
        "#E56565",
        "#D35454",
        "#C14343",
        "#AF3232",
        "#9D2121",
      ],
      // Tokyo Night Dark backgrounds
      dark: [
        "#C0CAF5",
        "#A9B1DC",
        "#9298C3",
        "#7B7FAA",
        "#565A89",
        "#414868",
        "#363B54",
        "#24283B",
        "#1F2335",
        "#1A1B26",
      ],
      // Tokyo Night Gray
      gray: [
        "#C0CAF5",
        "#A9B1DC",
        "#9298C3",
        "#7B7FAA",
        "#646991",
        "#4D5178",
        "#363B5F",
        "#282D46",
        "#1F2335",
        "#1A1B26",
      ],
      // Tokyo Night Indigo
      indigo: [
        "#F0F2FD",
        "#E1E5FB",
        "#C0C8F7",
        "#9FABF3",
        "#7E8EEF",
        "#6D7FE0",
        "#5C70D1",
        "#4B61C2",
        "#3A52B3",
        "#2943A4",
      ],
      // Tokyo Night Lime
      lime: [
        "#F5FAE8",
        "#EBF5D1",
        "#D5E9A0",
        "#BFDD6F",
        "#A9D13E",
        "#93C52D",
        "#7DB926",
        "#67AD1F",
        "#51A118",
        "#3B9511",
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
 * Corporate Blue - Based on ONE DARK PRO
 * Classic Atom/VS Code theme - https://github.com/Binaryify/OneDark-Pro
 * Blue #61AFEF, Cyan #56B6C2, Background #282C34
 */
const corporateBlueTemplate: ThemeTemplate = {
  id: "corporate-blue",
  name: "Corporate Blue",
  description: "Professional look inspired by One Dark Pro",
  category: "classic",
  icon: "IconBuilding",
  preview: {
    primaryColor: "#61AFEF",
    backgroundColor: "#282C34",
    textColor: "#ABB2BF",
  },
  theme: {
    primaryColor: "blue",
    primaryShade: { light: 5, dark: 6 },
    defaultRadius: "sm",
    cursorType: "pointer",
    colors: {
      // One Dark Blue - Primary
      blue: [
        "#EDF6FD",
        "#DBEDFB",
        "#B4D9F7",
        "#8DC5F3",
        "#61AFEF",
        "#529DD6",
        "#438BBD",
        "#3479A4",
        "#25678B",
        "#165572",
      ],
      // One Dark Cyan
      cyan: [
        "#ECF8F9",
        "#D9F1F3",
        "#AFE0E5",
        "#85CFD7",
        "#56B6C2",
        "#4AA4AF",
        "#3E929C",
        "#328089",
        "#266E76",
        "#1A5C63",
      ],
      // One Dark Teal (derived)
      teal: [
        "#E8F7F5",
        "#D1EFEB",
        "#A0DBD3",
        "#6FC7BB",
        "#4BBFAD",
        "#3DAE9C",
        "#2F9D8B",
        "#218C7A",
        "#137B69",
        "#056A58",
      ],
      // One Dark Green
      green: [
        "#F2F9ED",
        "#E5F3DB",
        "#C8E5B0",
        "#ABD785",
        "#98C379",
        "#88B06D",
        "#789D61",
        "#688A55",
        "#587749",
        "#48643D",
      ],
      // One Dark Yellow
      yellow: [
        "#FDF8E8",
        "#FBF1D1",
        "#F5DFA0",
        "#EFCD6F",
        "#E5C07B",
        "#CFAD6F",
        "#B99A63",
        "#A38757",
        "#8D744B",
        "#77613F",
      ],
      // One Dark Orange (from yellow)
      orange: [
        "#FDF4E8",
        "#FBE9D1",
        "#F5CFA0",
        "#EFB56F",
        "#D19A66",
        "#BC8A5C",
        "#A77A52",
        "#926A48",
        "#7D5A3E",
        "#684A34",
      ],
      // One Dark Red
      red: [
        "#FDEEED",
        "#FBDDDB",
        "#F5B4B0",
        "#EF8B85",
        "#E06C75",
        "#CA6169",
        "#B4565D",
        "#9E4B51",
        "#884045",
        "#723539",
      ],
      // One Dark Magenta/Pink
      pink: [
        "#FCEFF4",
        "#F9DFE9",
        "#F1BCD1",
        "#E999B9",
        "#E06C90",
        "#CA6182",
        "#B45674",
        "#9E4B66",
        "#884058",
        "#72354A",
      ],
      // One Dark Purple
      violet: [
        "#F6F0FA",
        "#EDE1F5",
        "#D9BFE7",
        "#C59DD9",
        "#C678DD",
        "#B26CC7",
        "#9E60B1",
        "#8A549B",
        "#764885",
        "#623C6F",
      ],
      // One Dark Grape
      grape: [
        "#F8F0FA",
        "#F1E1F5",
        "#E1BFE7",
        "#D19DD9",
        "#B985CC",
        "#A576B8",
        "#9167A4",
        "#7D5890",
        "#69497C",
        "#553A68",
      ],
      // One Dark Indigo
      indigo: [
        "#F0F2FA",
        "#E1E5F5",
        "#BFC8E7",
        "#9DABD9",
        "#7B8ECB",
        "#5971BD",
        "#4A62A8",
        "#3B5393",
        "#2C447E",
        "#1D3569",
      ],
      // One Dark Dark backgrounds
      dark: [
        "#ABB2BF",
        "#9DA4B0",
        "#8F96A1",
        "#818892",
        "#5C6370",
        "#4B5263",
        "#3E4451",
        "#282C34",
        "#21252B",
        "#1B1E23",
      ],
      // One Dark Gray
      gray: [
        "#ABB2BF",
        "#9DA4B0",
        "#8F96A1",
        "#818892",
        "#737A83",
        "#656C74",
        "#575E65",
        "#4B5263",
        "#3E4451",
        "#282C34",
      ],
      // One Dark Lime
      lime: [
        "#F5F9E8",
        "#EBF3D1",
        "#D5E5A0",
        "#BFD76F",
        "#A9C93E",
        "#93BB2D",
        "#7DAD26",
        "#679F1F",
        "#519118",
        "#3B8311",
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
 * Slate Minimal - Based on GRUVBOX
 * Retro groove color scheme - https://github.com/morhetz/gruvbox
 * Background #282828, Foreground #EBDBB2, Accent colors warm and earthy
 */
const slateMinimalTemplate: ThemeTemplate = {
  id: "slate-minimal",
  name: "Slate Minimal",
  description: "Minimalist retro tones inspired by Gruvbox",
  category: "classic",
  icon: "IconLayoutGrid",
  preview: {
    primaryColor: "#928374",
    backgroundColor: "#FBF1C7",
    textColor: "#3C3836",
  },
  theme: {
    primaryColor: "gray",
    primaryShade: { light: 6, dark: 4 },
    defaultRadius: "sm",
    cursorType: "pointer",
    colors: {
      // Gruvbox Gray (fg/bg tones)
      gray: [
        "#FBF1C7",
        "#EBDBB2",
        "#D5C4A1",
        "#BDAE93",
        "#A89984",
        "#928374",
        "#7C6F64",
        "#665C54",
        "#504945",
        "#3C3836",
      ],
      // Gruvbox Dark backgrounds
      dark: [
        "#EBDBB2",
        "#D5C4A1",
        "#BDAE93",
        "#A89984",
        "#928374",
        "#665C54",
        "#504945",
        "#3C3836",
        "#282828",
        "#1D2021",
      ],
      // Gruvbox Red
      red: [
        "#FDE8E4",
        "#FBD1C9",
        "#F5A090",
        "#EF6F57",
        "#CC241D",
        "#B8201A",
        "#A41C17",
        "#901814",
        "#7C1411",
        "#68100E",
      ],
      // Gruvbox Orange
      orange: [
        "#FDF0E4",
        "#FBE1C9",
        "#F5BF90",
        "#EF9D57",
        "#D65D0E",
        "#C1540D",
        "#AC4B0C",
        "#97420B",
        "#82390A",
        "#6D3009",
      ],
      // Gruvbox Yellow
      yellow: [
        "#FDF8E4",
        "#FBF1C9",
        "#F5DF90",
        "#EFCD57",
        "#D79921",
        "#C28A1E",
        "#AD7B1B",
        "#986C18",
        "#835D15",
        "#6E4E12",
      ],
      // Gruvbox Green
      green: [
        "#EEF5E4",
        "#DDEBC9",
        "#B8D390",
        "#93BB57",
        "#98971A",
        "#898817",
        "#7A7914",
        "#6B6A11",
        "#5C5B0E",
        "#4D4C0B",
      ],
      // Gruvbox Aqua/Teal
      teal: [
        "#E4F5EE",
        "#C9EBDD",
        "#90D3B8",
        "#57BB93",
        "#689D6A",
        "#5E8D60",
        "#547D56",
        "#4A6D4C",
        "#405D42",
        "#364D38",
      ],
      // Gruvbox Cyan (derived from aqua)
      cyan: [
        "#E4F5F3",
        "#C9EBE7",
        "#90D3CB",
        "#57BBAF",
        "#458588",
        "#3E787A",
        "#376B6C",
        "#305E5E",
        "#295150",
        "#224442",
      ],
      // Gruvbox Blue
      blue: [
        "#E8F0F5",
        "#D1E1EB",
        "#A0BFD3",
        "#6F9DBB",
        "#458588",
        "#3E787A",
        "#376B6C",
        "#305E5E",
        "#295150",
        "#224442",
      ],
      // Gruvbox Purple
      violet: [
        "#F3EAF5",
        "#E7D5EB",
        "#CBA8D3",
        "#AF7BBB",
        "#B16286",
        "#9F5879",
        "#8D4E6C",
        "#7B445F",
        "#693A52",
        "#573045",
      ],
      // Gruvbox Pink (lighter purple)
      pink: [
        "#F5E8F0",
        "#EBD1E1",
        "#D3A0BF",
        "#BB6F9D",
        "#D3869B",
        "#BE798C",
        "#A96C7D",
        "#945F6E",
        "#7F525F",
        "#6A4550",
      ],
      // Gruvbox Grape (darker purple)
      grape: [
        "#F0E8F3",
        "#E1D1E7",
        "#BFA0CF",
        "#9D6FB7",
        "#8F3F71",
        "#803966",
        "#71335B",
        "#622D50",
        "#532745",
        "#44213A",
      ],
      // Gruvbox Indigo (blue-purple)
      indigo: [
        "#EAE8F5",
        "#D5D1EB",
        "#A8A0D3",
        "#7B6FBB",
        "#6B5DA8",
        "#605497",
        "#554B86",
        "#4A4275",
        "#3F3964",
        "#343053",
      ],
      // Gruvbox Lime (bright green)
      lime: [
        "#F3F8E4",
        "#E7F1C9",
        "#CBDF90",
        "#AFCD57",
        "#B8BB26",
        "#A6A922",
        "#94971E",
        "#82851A",
        "#707316",
        "#5E6112",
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
 * Candy Pop - Based on SYNTHWAVE '84
 * Neon retro futuristic theme - https://github.com/robb0wen/synthwave-vscode
 * Hot Pink #FF7EDB, Cyan #72F1B8, Yellow #FEDE5D
 */
const candyPopTemplate: ThemeTemplate = {
  id: "candy-pop",
  name: "Candy Pop",
  description: "Vibrant neon colors inspired by Synthwave '84",
  category: "vibrant",
  icon: "IconCandy",
  preview: {
    primaryColor: "#FF7EDB",
    backgroundColor: "#262335",
    textColor: "#FFFFFF",
  },
  theme: {
    primaryColor: "pink",
    primaryShade: { light: 4, dark: 5 },
    defaultRadius: "xl",
    cursorType: "pointer",
    colors: {
      // Synthwave Hot Pink
      pink: [
        "#FFF0F9",
        "#FFE1F3",
        "#FFBFE5",
        "#FF9DD7",
        "#FF7EDB",
        "#E671C5",
        "#CD64AF",
        "#B45799",
        "#9B4A83",
        "#823D6D",
      ],
      // Synthwave Cyan/Green
      cyan: [
        "#E8FDF5",
        "#D1FBEB",
        "#A0F5D4",
        "#72F1B8",
        "#5FD9A4",
        "#4CC190",
        "#39A97C",
        "#269168",
        "#137954",
        "#006140",
      ],
      // Synthwave Teal
      teal: [
        "#E4FBF8",
        "#C9F7F1",
        "#90EBDF",
        "#57DFCD",
        "#36F9D9",
        "#2EE0C3",
        "#26C7AD",
        "#1EAE97",
        "#169581",
        "#0E7C6B",
      ],
      // Synthwave Yellow
      yellow: [
        "#FFFCE8",
        "#FFF9D1",
        "#FFF1A0",
        "#FFE96F",
        "#FEDE5D",
        "#E5C854",
        "#CCB24B",
        "#B39C42",
        "#9A8639",
        "#817030",
      ],
      // Synthwave Orange
      orange: [
        "#FFF4E8",
        "#FFE9D1",
        "#FFCFA0",
        "#FFB56F",
        "#F97E72",
        "#E07167",
        "#C7645C",
        "#AE5751",
        "#954A46",
        "#7C3D3B",
      ],
      // Synthwave Red
      red: [
        "#FFECEC",
        "#FFD9D9",
        "#FFAFAF",
        "#FF8585",
        "#FE4450",
        "#E53D48",
        "#CC3640",
        "#B32F38",
        "#9A2830",
        "#812128",
      ],
      // Synthwave Violet
      violet: [
        "#F8EEFF",
        "#F1DDFF",
        "#E0B8FF",
        "#CF93FF",
        "#BB86FC",
        "#A879E3",
        "#956CCA",
        "#825FB1",
        "#6F5298",
        "#5C457F",
      ],
      // Synthwave Grape/Purple
      grape: [
        "#F5EDFF",
        "#EBDBFF",
        "#D4B4FF",
        "#BD8DFF",
        "#AF6DF7",
        "#9C62DE",
        "#8957C5",
        "#764CAC",
        "#634193",
        "#50367A",
      ],
      // Synthwave Blue
      blue: [
        "#ECF3FF",
        "#D9E7FF",
        "#B0CBFF",
        "#87AFFF",
        "#6E9FFF",
        "#638FE6",
        "#587FCD",
        "#4D6FB4",
        "#425F9B",
        "#374F82",
      ],
      // Synthwave Indigo
      indigo: [
        "#EEEEFF",
        "#DDDDFF",
        "#B8B8FF",
        "#9393FF",
        "#7676D9",
        "#6A6AC3",
        "#5E5EAD",
        "#525297",
        "#464681",
        "#3A3A6B",
      ],
      // Synthwave Green
      green: [
        "#ECFBF0",
        "#D9F7E1",
        "#B0EBC0",
        "#87DF9F",
        "#72F1B8",
        "#67D9A6",
        "#5CC194",
        "#51A982",
        "#469170",
        "#3B795E",
      ],
      // Synthwave Lime
      lime: [
        "#F4FDE8",
        "#E9FBD1",
        "#D0F5A0",
        "#B7EF6F",
        "#B4E940",
        "#A2D23A",
        "#90BB34",
        "#7EA42E",
        "#6C8D28",
        "#5A7622",
      ],
      // Synthwave Dark backgrounds
      dark: [
        "#FFFFFF",
        "#E0DFF0",
        "#C1BFE1",
        "#A29FD2",
        "#837FC3",
        "#645FB4",
        "#453FA5",
        "#34294D",
        "#262335",
        "#1A1726",
      ],
      // Synthwave Gray
      gray: [
        "#F0EFF8",
        "#E1DFF1",
        "#C3BFE3",
        "#A59FD5",
        "#877FC7",
        "#6F67A5",
        "#574F83",
        "#3F3761",
        "#271F3F",
        "#0F071D",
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
 * Earthy Warm - Based on MONOKAI
 * Classic warm code theme - https://monokai.pro
 * Yellow #E6DB74, Orange #FD971F, Red #F92672, Green #A6E22E
 */
const earthyWarmTemplate: ThemeTemplate = {
  id: "earthy-warm",
  name: "Earthy Warm",
  description: "Warm tones inspired by the classic Monokai theme",
  category: "classic",
  icon: "IconPlant",
  preview: {
    primaryColor: "#FD971F",
    backgroundColor: "#272822",
    textColor: "#F8F8F2",
  },
  theme: {
    primaryColor: "orange",
    primaryShade: { light: 4, dark: 5 },
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      // Monokai Orange - Primary
      orange: [
        "#FFF4E6",
        "#FFE9CD",
        "#FFCF98",
        "#FFB563",
        "#FD971F",
        "#E4881C",
        "#CB7919",
        "#B26A16",
        "#995B13",
        "#804C10",
      ],
      // Monokai Yellow
      yellow: [
        "#FDFBE8",
        "#FBF7D1",
        "#F5EBA0",
        "#EFDF6F",
        "#E6DB74",
        "#CFC568",
        "#B8AF5C",
        "#A19950",
        "#8A8344",
        "#736D38",
      ],
      // Monokai Red/Pink
      red: [
        "#FFEAEF",
        "#FFD5DF",
        "#FFA7BC",
        "#FF7999",
        "#F92672",
        "#E02267",
        "#C71E5C",
        "#AE1A51",
        "#951646",
        "#7C123B",
      ],
      // Monokai Pink (lighter version)
      pink: [
        "#FFECF2",
        "#FFD9E5",
        "#FFAFC8",
        "#FF85AB",
        "#F95B92",
        "#E05284",
        "#C74976",
        "#AE4068",
        "#95375A",
        "#7C2E4C",
      ],
      // Monokai Green
      green: [
        "#F6FCE6",
        "#EDF9CD",
        "#D8F198",
        "#C3E963",
        "#A6E22E",
        "#96CB29",
        "#86B424",
        "#769D1F",
        "#66861A",
        "#566F15",
      ],
      // Monokai Blue
      blue: [
        "#E8F4FA",
        "#D1E9F5",
        "#A0CFE7",
        "#6FB5D9",
        "#66D9EF",
        "#5CC3D7",
        "#52ADBF",
        "#4897A7",
        "#3E818F",
        "#346B77",
      ],
      // Monokai Cyan
      cyan: [
        "#E6FAFC",
        "#CDF5F9",
        "#98E7F1",
        "#63D9E9",
        "#66D9EF",
        "#5CC3D7",
        "#52ADBF",
        "#4897A7",
        "#3E818F",
        "#346B77",
      ],
      // Monokai Teal (derived)
      teal: [
        "#E4F8F6",
        "#C9F1ED",
        "#90DFD7",
        "#57CDC1",
        "#4DBDAF",
        "#44AA9D",
        "#3B978B",
        "#328479",
        "#297167",
        "#205E55",
      ],
      // Monokai Violet
      violet: [
        "#F4ECFA",
        "#E9D9F5",
        "#D0AFE7",
        "#B785D9",
        "#AE81FF",
        "#9C74E6",
        "#8A67CD",
        "#785AB4",
        "#664D9B",
        "#544082",
      ],
      // Monokai Grape
      grape: [
        "#F6EDF8",
        "#EDDBF1",
        "#D8B4E0",
        "#C38DCF",
        "#9E6DBE",
        "#8E62AB",
        "#7E5798",
        "#6E4C85",
        "#5E4172",
        "#4E365F",
      ],
      // Monokai Indigo
      indigo: [
        "#EFEDF8",
        "#DFDBF1",
        "#BCB4E0",
        "#998DCF",
        "#7B6DBE",
        "#6F62AB",
        "#635798",
        "#574C85",
        "#4B4172",
        "#3F365F",
      ],
      // Monokai Lime
      lime: [
        "#F8FCE4",
        "#F1F9C9",
        "#E0EF90",
        "#CFE557",
        "#C4E233",
        "#B0CB2E",
        "#9CB429",
        "#889D24",
        "#74861F",
        "#606F1A",
      ],
      // Monokai Dark backgrounds
      dark: [
        "#F8F8F2",
        "#E8E8E2",
        "#C8C8C2",
        "#A8A8A2",
        "#888882",
        "#75715E",
        "#49483E",
        "#3E3D32",
        "#272822",
        "#1E1E19",
      ],
      // Monokai Gray
      gray: [
        "#F8F8F2",
        "#E6E6E0",
        "#CCCCC6",
        "#B2B2AC",
        "#989892",
        "#75715E",
        "#62624A",
        "#4F4F3E",
        "#3C3C32",
        "#292926",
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
 * Arctic - Based on MATERIAL PALENIGHT
 * Elegant purple-blue theme - https://github.com/material-theme/vsc-material-theme
 * Purple #C792EA, Cyan #89DDFF, Blue #82AAFF, Background #292D3E
 */
const arcticTemplate: ThemeTemplate = {
  id: "arctic",
  name: "Arctic",
  description: "Cool elegant tones inspired by Material Palenight",
  category: "modern",
  icon: "IconSnowflake",
  preview: {
    primaryColor: "#82AAFF",
    backgroundColor: "#292D3E",
    textColor: "#A6ACCD",
  },
  theme: {
    primaryColor: "blue",
    primaryShade: { light: 4, dark: 5 },
    defaultRadius: "md",
    cursorType: "pointer",
    colors: {
      // Palenight Blue
      blue: [
        "#EBF1FF",
        "#D7E3FF",
        "#ACC4FF",
        "#82AAFF",
        "#7499E6",
        "#6688CD",
        "#5877B4",
        "#4A669B",
        "#3C5582",
        "#2E4469",
      ],
      // Palenight Cyan
      cyan: [
        "#E8FBFF",
        "#D1F7FF",
        "#A0EDFF",
        "#89DDFF",
        "#7BC7E6",
        "#6DB1CD",
        "#5F9BB4",
        "#51859B",
        "#436F82",
        "#355969",
      ],
      // Palenight Teal
      teal: [
        "#E4F9F5",
        "#C9F3EB",
        "#90E3D3",
        "#57D3BB",
        "#80CBC4",
        "#73B7B0",
        "#66A39C",
        "#598F88",
        "#4C7B74",
        "#3F6760",
      ],
      // Palenight Green
      green: [
        "#E8F9EC",
        "#D1F3D9",
        "#A0E3B0",
        "#6FD387",
        "#C3E88D",
        "#B0D17F",
        "#9DBA71",
        "#8AA363",
        "#778C55",
        "#647547",
      ],
      // Palenight Yellow
      yellow: [
        "#FFFBE8",
        "#FFF7D1",
        "#FFEBA0",
        "#FFDF6F",
        "#FFCB6B",
        "#E6B760",
        "#CDA355",
        "#B48F4A",
        "#9B7B3F",
        "#826734",
      ],
      // Palenight Orange
      orange: [
        "#FFF4E8",
        "#FFE9D1",
        "#FFCFA0",
        "#FFB56F",
        "#F78C6C",
        "#DE7E61",
        "#C57056",
        "#AC624B",
        "#935440",
        "#7A4635",
      ],
      // Palenight Red
      red: [
        "#FFECEC",
        "#FFD9D9",
        "#FFAFAF",
        "#FF8585",
        "#F07178",
        "#D8666C",
        "#C05B60",
        "#A85054",
        "#904548",
        "#783A3C",
      ],
      // Palenight Pink
      pink: [
        "#FFECF4",
        "#FFD9E9",
        "#FFAFCF",
        "#FF85B5",
        "#FF5370",
        "#E64B65",
        "#CD435A",
        "#B43B4F",
        "#9B3344",
        "#822B39",
      ],
      // Palenight Violet/Purple
      violet: [
        "#F8EDFC",
        "#F1DBF9",
        "#E0B4F1",
        "#CF8DE9",
        "#C792EA",
        "#B383D3",
        "#9F74BC",
        "#8B65A5",
        "#77568E",
        "#634777",
      ],
      // Palenight Grape
      grape: [
        "#F4EAFA",
        "#E9D5F5",
        "#D0A8E7",
        "#B77BD9",
        "#A56ACB",
        "#945FB7",
        "#8354A3",
        "#72498F",
        "#613E7B",
        "#503367",
      ],
      // Palenight Indigo
      indigo: [
        "#EEEDF8",
        "#DDDBF1",
        "#B8B4E0",
        "#938DCF",
        "#7B78C2",
        "#6F6CAF",
        "#63609C",
        "#575489",
        "#4B4876",
        "#3F3C63",
      ],
      // Palenight Lime
      lime: [
        "#F4FBE6",
        "#E9F7CD",
        "#D0EB98",
        "#B7DF63",
        "#D4E157",
        "#BFCB4E",
        "#AAB545",
        "#959F3C",
        "#808933",
        "#6B732A",
      ],
      // Palenight Dark backgrounds
      dark: [
        "#A6ACCD",
        "#959BBD",
        "#848AAD",
        "#73799D",
        "#676E95",
        "#4E5579",
        "#3A3F58",
        "#292D3E",
        "#1F222E",
        "#15171F",
      ],
      // Palenight Gray
      gray: [
        "#A6ACCD",
        "#969CBB",
        "#868CA9",
        "#767C97",
        "#676E95",
        "#5A6080",
        "#4D526B",
        "#404456",
        "#333641",
        "#26282C",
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
  earthyWarmTemplate,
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
