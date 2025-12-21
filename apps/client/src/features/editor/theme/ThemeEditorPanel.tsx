import {
  Box,
  Button,
  Collapse,
  Group,
  Paper,
  Space,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  IconChevronDown,
  IconDevices,
  IconHandClick,
  IconInnerShadowBottomRight,
  IconLetterCase,
  IconPalette,
  IconProps,
  IconRulerMeasure,
  IconSettings,
} from "@tabler/icons-react";
import { ComponentType } from "react";
import { useTranslation } from "react-i18next";

import { ThemeSection } from "./types";
import { useThemeEditorContext } from "./hooks/useThemeEditorContext";

// Colors
import { AutoContrastControl } from "./controls/colors/AutoContrastControl";
import { BlackControl } from "./controls/colors/BlackControl";
import { ColorsControl } from "./controls/colors/ColorsControl";
import { DefaultGradientControl } from "./controls/colors/DefaultGradientControl";
import { LuminanceThresholdControl } from "./controls/colors/LuminanceThresholdControl";
import { PrimaryColorControl } from "./controls/colors/PrimaryColorControl";
import { PrimaryShadeControl } from "./controls/colors/PrimaryShadeControl";
import { WhiteControl } from "./controls/colors/WhiteControl";

// Typography
import { FontFamilyControl } from "./controls/typography/FontFamilyControl";
import { FontFamilyMonospaceControl } from "./controls/typography/FontFamilyMonospaceControl";
import { HeadingsFontFamilyControl } from "./controls/typography/HeadingsFontFamilyControl";
import { HeadingsFontWeightControl } from "./controls/typography/HeadingsFontWeightControl";
import { HeadingSizesControl } from "./controls/typography/HeadingSizesControl";
import { HeadingsTextWrapControl } from "./controls/typography/HeadingsTextWrapControl";

// Spacing & Sizing
import { FontSizesControl } from "./controls/spacing-sizing/FontSizesControl";
import { LineHeightsControl } from "./controls/spacing-sizing/LineHeightsControl";
import { ScaleControl } from "./controls/spacing-sizing/ScaleControl";
import { SpacingControl } from "./controls/spacing-sizing/SpacingControl";

// Borders & Shadows
import { CornerShapeControl } from "./controls/borders-shadows/CornerShapeControl";
import { DefaultRadiusControl } from "./controls/borders-shadows/DefaultRadiusControl";
import { RadiusControl } from "./controls/borders-shadows/RadiusControl";
import { ShadowsControl } from "./controls/borders-shadows/ShadowsControl";

// Breakpoints & Responsiveness
import { BreakpointsControl } from "./controls/breakpoints-responsiveness/BreakpointsControl";
import { RespectReducedMotionControl } from "./controls/breakpoints-responsiveness/RespectReducedMotionControl";

// Interaction
import { CursorTypeControl } from "./controls/interaction/CursorTypeControl";
import { FocusRingControl } from "./controls/interaction/FocusRingControl";

// Other Settings
import { FontSmoothingControl } from "./controls/other-settings/FontSmoothingControl";

interface ThemeSectionConfig {
  titleKey: string;
  icon: ComponentType<IconProps>;
  controls: ComponentType[];
}

const THEME_SECTIONS: Record<ThemeSection, ThemeSectionConfig> = {
  colors: {
    titleKey: "colors",
    icon: IconPalette,
    controls: [
      WhiteControl,
      BlackControl,
      ColorsControl,
      PrimaryColorControl,
      PrimaryShadeControl,
      AutoContrastControl,
      LuminanceThresholdControl,
      DefaultGradientControl,
    ],
  },
  typography: {
    titleKey: "typography",
    icon: IconLetterCase,
    controls: [
      FontFamilyControl,
      FontFamilyMonospaceControl,
      HeadingsFontFamilyControl,
      HeadingsFontWeightControl,
      HeadingsTextWrapControl,
      HeadingSizesControl,
    ],
  },
  "spacing-sizing": {
    titleKey: "spacingSizing",
    icon: IconRulerMeasure,
    controls: [
      ScaleControl,
      SpacingControl,
      FontSizesControl,
      LineHeightsControl,
    ],
  },
  "borders-shadows": {
    titleKey: "bordersShadows",
    icon: IconInnerShadowBottomRight,
    controls: [RadiusControl, DefaultRadiusControl, ShadowsControl, CornerShapeControl],
  },
  "breakpoints-responsiveness": {
    titleKey: "breakpointsResponsiveness",
    icon: IconDevices,
    controls: [BreakpointsControl, RespectReducedMotionControl],
  },
  interaction: {
    titleKey: "interaction",
    icon: IconHandClick,
    controls: [FocusRingControl, CursorTypeControl],
  },
  "other-settings": {
    titleKey: "otherSettings",
    icon: IconSettings,
    controls: [FontSmoothingControl],
  },
};

export function ThemeEditorPanel() {
  const { t } = useTranslation("editor");
  const { toggleSection, isExpanded } = useThemeEditorContext();

  const iconSize: IconProps["size"] = "1rem";

  return (
    <Box>
      <Stack gap="sm">
        {(
          Object.entries(THEME_SECTIONS) as [ThemeSection, ThemeSectionConfig][]
        ).map(([key, section]) => {
          const Icon = section.icon;
          return (
            <Paper key={key} shadow="xs">
              <Stack gap={0}>
                <Button
                  onClick={() => toggleSection(key)}
                  px="xs"
                  w="100%"
                  variant="transparent"
                  color="dimmed"
                  c="bright"
                  fullWidth
                  display="block"
                  styles={{
                    inner: {
                      justifyContent: "unset",
                      width: "100%",
                      display: "block",
                    },
                  }}
                >
                  <Group justify="space-between" w="100%">
                    <Group>
                      <Icon size={iconSize} />
                      <Text>{t(section.titleKey)}</Text>
                    </Group>

                    <ThemeIcon size="sm" variant="subtle" c="dimmed">
                      <IconChevronDown
                        size="1rem"
                        style={{
                          transition: "rotate 200ms ease",
                          rotate: isExpanded(key) ? "180deg" : undefined,
                        }}
                      />
                    </ThemeIcon>
                  </Group>
                </Button>

                <Collapse in={isExpanded(key)}>
                  <Stack p="xs" gap="xs">
                    {section.controls.map((Control, index) => (
                      <Control key={index} />
                    ))}
                  </Stack>
                </Collapse>
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      <Space h="25dvh" />
    </Box>
  );
}
