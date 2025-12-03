import {
  Accordion,
  ActionIcon,
  Box,
  Divider,
  Group,
  MantineStyleProps,
  ScrollArea,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil } from "@tabler/icons-react";

export interface AvailableStyleProps {
  prop: keyof MantineStyleProps;
  cssProperty: string;
  themeKey: string | null;
}

const listStyleProps: AvailableStyleProps[] = [
  { prop: "bd", cssProperty: "border", themeKey: null },
  { prop: "bdrs", cssProperty: "borderRadius", themeKey: null },
  { prop: "bg", cssProperty: "background", themeKey: "theme.colors" },
  { prop: "bga", cssProperty: "backgroundAttachment", themeKey: null },
  { prop: "bgp", cssProperty: "backgroundPosition", themeKey: null },
  { prop: "bgr", cssProperty: "backgroundRepeat", themeKey: null },
  { prop: "bgsz", cssProperty: "backgroundSize", themeKey: null },
  { prop: "bottom", cssProperty: "bottom", themeKey: null },
  { prop: "c", cssProperty: "color", themeKey: null },
  { prop: "display", cssProperty: "display", themeKey: null },
  { prop: "ff", cssProperty: "fontFamily", themeKey: null },
  { prop: "flex", cssProperty: "flex", themeKey: null },
  { prop: "fs", cssProperty: "fontStyle", themeKey: null },
  { prop: "fw", cssProperty: "fontWeight", themeKey: null },
  { prop: "fz", cssProperty: "fontSize", themeKey: "theme.fontSizes" },
  { prop: "h", cssProperty: "height", themeKey: "theme.spacing" },
  { prop: "inset", cssProperty: "inset", themeKey: null },
  { prop: "left", cssProperty: "left", themeKey: null },
  { prop: "lh", cssProperty: "lineHeight", themeKey: "theme.lineHeights" },
  { prop: "lts", cssProperty: "letterSpacing", themeKey: null },
  { prop: "m", cssProperty: "margin", themeKey: "theme.spacing" },
  { prop: "mah", cssProperty: "maxHeight", themeKey: "theme.spacing" },
  { prop: "maw", cssProperty: "maxWidth", themeKey: "theme.spacing" },
  { prop: "mb", cssProperty: "marginBottom", themeKey: "theme.spacing" },
  { prop: "me", cssProperty: "marginInlineEnd", themeKey: "theme.spacing" },
  { prop: "mih", cssProperty: "minHeight", themeKey: "theme.spacing" },
  { prop: "miw", cssProperty: "minWidth", themeKey: "theme.spacing" },
  { prop: "ml", cssProperty: "marginLeft", themeKey: "theme.spacing" },
  { prop: "mr", cssProperty: "marginRight", themeKey: "theme.spacing" },
  { prop: "ms", cssProperty: "marginInlineStart", themeKey: "theme.spacing" },
  { prop: "mt", cssProperty: "marginTop", themeKey: "theme.spacing" },
  { prop: "mx", cssProperty: "marginInline", themeKey: "theme.spacing" },
  { prop: "my", cssProperty: "marginBlock", themeKey: "theme.spacing" },
  { prop: "opacity", cssProperty: "opacity", themeKey: null },
  { prop: "p", cssProperty: "padding", themeKey: "theme.spacing" },
  { prop: "pb", cssProperty: "paddingBottom", themeKey: "theme.spacing" },
  { prop: "pe", cssProperty: "paddingInlineEnd", themeKey: "theme.spacing" },
  { prop: "pl", cssProperty: "paddingLeft", themeKey: "theme.spacing" },
  { prop: "pos", cssProperty: "position", themeKey: null },
  { prop: "pr", cssProperty: "paddingRight", themeKey: "theme.spacing" },
  { prop: "ps", cssProperty: "paddingInlineStart", themeKey: "theme.spacing" },
  { prop: "pt", cssProperty: "paddingTop", themeKey: "theme.spacing" },
  { prop: "px", cssProperty: "paddingInline", themeKey: "theme.spacing" },
  { prop: "py", cssProperty: "paddingBlock", themeKey: "theme.spacing" },
  { prop: "right", cssProperty: "right", themeKey: null },
  { prop: "ta", cssProperty: "textAlign", themeKey: null },
  { prop: "td", cssProperty: "textDecoration", themeKey: null },
  { prop: "top", cssProperty: "top", themeKey: null },
  { prop: "tt", cssProperty: "textTransform", themeKey: null },
  { prop: "w", cssProperty: "width", themeKey: "theme.spacing" },
];

export default function BoxAside() {
  return (
    <>
      <ScrollArea h={"100%"} overscrollBehavior="contain">
        <Accordion
          multiple
          /* value={value}
          onChange={(value) => {
            setValue(value as TypeAllControls[]);
          }} */
        >
          <Accordion.Item value="colors">
            <Accordion.Control>Style Props</Accordion.Control>

            <Accordion.Panel>
              <Stack gap={0} py={"xs"}>
                {listStyleProps.map(({ prop, cssProperty, themeKey }) => {
                  return (
                    <Box key={prop} py={"sm"}>
                      <Group
                        justify="space-between"
                        align="center"
                        /* p={"sm"} */
                      >
                        <Stack gap={"0.25rem"}>
                          <Group align="center" gap={"xs"}>
                            <Text inline fw={"bold"}>
                              {prop}
                            </Text>

                            {themeKey ? (
                              <>
                                <Divider orientation="vertical" />

                                <Text
                                  size="xs"
                                  c={"dimmed"}
                                  fs={"italic"}
                                  inline
                                >
                                  {themeKey.replace("theme.", "")}
                                </Text>
                              </>
                            ) : null}
                          </Group>

                          {cssProperty ? (
                            <>
                              <Text inline size="xs" c={"dimmed"}>
                                {cssProperty}
                              </Text>
                            </>
                          ) : null}
                        </Stack>

                        <Group gap={"xs"}>
                          <ActionIcon
                            size={"md"}
                            variant="subtle"
                            color="bright"
                          >
                            <IconPencil size={"1.25rem"} />
                          </ActionIcon>
                        </Group>
                      </Group>
                    </Box>
                  );
                })}
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </ScrollArea>
    </>
  );
}
