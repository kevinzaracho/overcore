import { Box, Group, Stack, Title } from "@mantine/core";
import { localFonts } from "../fonts/local-fonts";
import { RenderMainFavicon } from "../sidebar/render-main-favicon";

export function LogoText() {
  return (
    <Group align="center">
      <Box w={"2rem"} h={"2rem"}>
        <RenderMainFavicon />
      </Box>

      <Stack gap={0}>
        <Title
          order={3}
          fz={"1.5rem"}
          ff={localFonts.dosis.fontFamily}
          fw={"bold"}
        >
          Mantine Studio
        </Title>
      </Stack>
    </Group>
  );
}
