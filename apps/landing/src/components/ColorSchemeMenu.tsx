import {
  ActionIcon,
  Menu,
  MenuDropdown,
  MenuItem,
  MenuLabel,
  MenuTarget,
  Tooltip,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import {
  IconBrightnessAuto,
  IconCheck,
  IconMoon,
  IconSunHigh,
} from "@tabler/icons-react";
import { useModeAnimation } from "@overcore/shared";
import type { RefObject } from "react";
import { useState } from "react";

export function ColorSchemeMenu() {
  const computedColorScheme = useComputedColorScheme(undefined, {
    getInitialValueInEffect: false,
  });

  const { ref, setColorScheme } = useModeAnimation();
  const { colorScheme } = useMantineColorScheme();
  const [menuOpened, setMenuOpened] = useState(false);

  return (
    <Menu opened={menuOpened} onChange={setMenuOpened} withArrow>
      <MenuTarget>
        <Tooltip label="Color scheme" disabled={menuOpened}>
          <ActionIcon
            variant="subtle"
            color="default"
            ref={!menuOpened ? (ref as RefObject<HTMLButtonElement>) : null}
          >
            {computedColorScheme === "light" ? (
              <IconSunHigh size={"1.25rem"} />
            ) : (
              <IconMoon size={"1.25rem"} />
            )}
          </ActionIcon>
        </Tooltip>
      </MenuTarget>

      <MenuDropdown
        ref={menuOpened ? (ref as RefObject<HTMLDivElement>) : null}
      >
        <MenuLabel>Color scheme</MenuLabel>

        <MenuItem
          closeMenuOnClick={false}
          onClick={() => setColorScheme("auto")}
          leftSection={<IconBrightnessAuto size={"1rem"} />}
          rightSection={
            <IconCheck
              size={"1rem"}
              opacity={colorScheme === "auto" ? 1 : 0}
            />
          }
        >
          System
        </MenuItem>

        <MenuItem
          closeMenuOnClick={false}
          onClick={() => setColorScheme("light")}
          leftSection={<IconSunHigh size={"1rem"} />}
          rightSection={
            <IconCheck
              size={"1rem"}
              opacity={colorScheme === "light" ? 1 : 0}
            />
          }
        >
          Light
        </MenuItem>

        <MenuItem
          closeMenuOnClick={false}
          onClick={() => setColorScheme("dark")}
          leftSection={<IconMoon size={"1rem"} />}
          rightSection={
            <IconCheck
              size={"1rem"}
              opacity={colorScheme === "dark" ? 1 : 0}
            />
          }
        >
          Dark
        </MenuItem>
      </MenuDropdown>
    </Menu>
  );
}
