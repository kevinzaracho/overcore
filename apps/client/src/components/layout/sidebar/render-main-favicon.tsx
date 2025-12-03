import { useComputedColorScheme, useMantineTheme } from "@mantine/core";
import { Favicon } from "@providers/mantine/favicon";
import { useFaviconFromComponent } from "@providers/mantine/use-favicon-from-component";

export function RenderMainFavicon() {
  const theme = useMantineTheme();

  const scheme = useComputedColorScheme();

  const primaryShade =
    typeof theme.primaryShade === "number"
      ? theme.primaryShade
      : theme.primaryShade[scheme];

  const fill = theme.colors[theme.primaryColor][primaryShade];
  const fillText = theme.colors[theme.primaryColor][0];

  useFaviconFromComponent(<Favicon fill={fill} fillText={fillText} />);

  return (
    <>
      <Favicon fill={fill} fillText={fillText} />
    </>
  );
}
