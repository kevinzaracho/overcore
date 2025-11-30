import {
  DEFAULT_THEME as DEFAULT_THEME_ORIGINAL,
  DefaultMantineColor,
  MantineColorsTuple,
} from "@mantine/core";
import { Preset } from "../storage.presets";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { variantColorResolver, components, ...DEFAULT_THEME } =
  DEFAULT_THEME_ORIGINAL;

const colors: Partial<Record<DefaultMantineColor, MantineColorsTuple>> = {
  dark: [
    `hsl(220, 19%, 79%)`,
    `hsl(220, 19%, 72%)`,
    `hsl(220, 19%, 51%)`,
    `hsl(220, 19%, 41%)`,
    `hsl(220, 19%, 26%)`,
    `hsl(220, 19%, 23%)`,
    `hsl(220, 19%, 18%)`,
    `hsl(220, 19%, 14%)`,
    `hsl(220, 19%, 12%)`,
    `hsl(220, 19%, 8%)`,
  ],
  gray: [
    `hsl(220, 30%, 98%)`,
    `hsl(220, 30%, 95%)`,
    `hsl(220, 30%, 93%)`,
    `hsl(220, 30%, 89%)`,
    `hsl(220, 30%, 83%)`,
    `hsl(220, 30%, 71%)`,
    `hsl(220, 30%, 56%)`,
    `hsl(220, 30%, 31%)`,
    `hsl(220, 30%, 23%)`,
    `hsl(220, 30%, 15%)`,
  ],
  orange: [
    `hsl(24, 100%, 95%)`,
    `hsl(24, 100%, 90%)`,
    `hsl(24, 100%, 83%)`,
    `hsl(24, 100%, 74%)`,
    `hsl(24, 100%, 65%)`,
    `hsl(24, 100%, 58%)`,
    `hsl(24, 98%, 54%)`,
    `hsl(24, 94%, 50%)`,
    `hsl(24, 90%, 48%)`,
    `hsl(24, 87%, 45%)`,
  ],
  blue: [
    `hsl(222, 100%, 98%)`,
    `hsl(222, 100%, 95%)`,
    `hsl(222, 100%, 89%)`,
    `hsl(222, 100%, 83%)`,
    `hsl(222, 100%, 76%)`,
    `hsl(222, 100%, 71%)`,
    `hsl(222, 94%, 65%)`,
    `hsl(222, 86%, 59%)`,
    `hsl(222, 74%, 54%)`,
    `hsl(222, 65%, 48%)`,
  ],
  violet: [
    `hsl(269, 100%, 95%)`,
    `hsl(269, 100%, 90%)`,
    `hsl(269, 100%, 83%)`,
    `hsl(269, 100%, 74%)`,
    `hsl(269, 100%, 65%)`,
    `hsl(269, 100%, 58%)`,
    `hsl(269, 98%, 54%)`,
    `hsl(269, 94%, 50%)`,
    `hsl(269, 90%, 48%)`,
    `hsl(269, 87%, 45%)`,
  ],
  pink: [
    `hsl(327, 100%, 97%)`,
    `hsl(327, 100%, 94%)`,
    `hsl(327, 91%, 87%)`,
    `hsl(327, 90%, 81%)`,
    `hsl(327, 88%, 74%)`,
    `hsl(327, 82%, 67%)`,
    `hsl(327, 76%, 59%)`,
    `hsl(327, 67%, 52%)`,
    `hsl(327, 68%, 45%)`,
    `hsl(327, 69%, 38%)`,
  ],
  red: [
    `hsl(359, 100%, 98%)`,
    `hsl(359, 100%, 95%)`,
    `hsl(359, 100%, 89%)`,
    `hsl(359, 100%, 83%)`,
    `hsl(359, 100%, 76%)`,
    `hsl(359, 100%, 71%)`,
    `hsl(359, 94%, 65%)`,
    `hsl(359, 86%, 59%)`,
    `hsl(359, 74%, 54%)`,
    `hsl(359, 65%, 48%)`,
  ],
} as const;

export const presetGrow2on: Preset = {
  id: "GROW2ON",
  name: "Grow2on",
  theme: {
    ...DEFAULT_THEME,
    colors: {
      ...DEFAULT_THEME.colors,
      ...Object.fromEntries(
        Object.entries(colors).filter(([, value]) => value !== undefined)
      ),
    },
    fontFamily: "roboto",
    fontFamilyMonospace: "roboto-mono",
    headings: {
      ...DEFAULT_THEME.headings,
      fontFamily: "roboto",
      fontWeight: "500",
    },
    primaryColor: "pink",
    primaryShade: { light: 8, dark: 8 },
    defaultRadius: "md",
  },
};
