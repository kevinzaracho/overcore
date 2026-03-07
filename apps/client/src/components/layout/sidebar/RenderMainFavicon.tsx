import { useComputedColorScheme, useMantineTheme } from "@mantine/core";
import { OvercoreIcon } from "@overcore/brand";
import { useDynamicFavicon } from "@overcore/brand";

export function RenderMainFavicon() {
  const theme = useMantineTheme();
  const scheme = useComputedColorScheme();

  const primaryShade =
    typeof theme.primaryShade === "number"
      ? theme.primaryShade
      : theme.primaryShade[scheme];

  const fill = theme.colors[theme.primaryColor][primaryShade];

  useDynamicFavicon(fill);

  return <OvercoreIcon color={fill} size="100%" strokeWidth={2} />;
}
