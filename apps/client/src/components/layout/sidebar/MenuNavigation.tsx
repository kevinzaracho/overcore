import {
  Button,
  NavLink,
  Popover,
  PopoverDropdown,
  PopoverTarget,
  Stack,
} from "@mantine/core";
import {
  IconChevronDown,
  IconColorSwatch,
  IconHome,
} from "@tabler/icons-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink as NL } from "react-router";

export function MenuNavigation() {
  const { t } = useTranslation("sidebar");
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Popover opened={opened} onChange={setOpened}>
        <PopoverTarget>
          <Button
            onClick={() => setOpened((o) => !o)}
            size="xs"
            variant="light"
            leftSection={<IconHome size={"1rem"} />}
            rightSection={<IconChevronDown size={"1rem"} />}
          >
            {t("theme")}
          </Button>
        </PopoverTarget>

        <PopoverDropdown p={0}>
          <Stack gap={0}>
            <NavLink
              component={NL}
              variant="light"
              label={t("start")}
              leftSection={<IconHome size={"1rem"} />}
              to={"/"}
            />

            <NavLink
              component={NL}
              variant="light"
              label={t("themes")}
              leftSection={<IconColorSwatch size={"1rem"} />}
              to={"/themes"}
            />
          </Stack>
        </PopoverDropdown>
      </Popover>
    </>
  );
}
