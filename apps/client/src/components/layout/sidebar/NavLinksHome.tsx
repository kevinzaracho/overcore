import { NavLink, Stack } from "@mantine/core";
import { IconColorSwatch, IconHome } from "@tabler/icons-react";
import { NavLink as NL } from "react-router";

export function NavLinks() {
  return (
    <>
      <Stack gap={0}>
        <NavLink
          component={NL}
          variant="light"
          label="Start"
          leftSection={<IconHome size={"1rem"} />}
          to={"/"}
        />

        <NavLink
          component={NL}
          variant="light"
          label="Themes"
          leftSection={<IconColorSwatch size={"1rem"} />}
          to={"/themes"}
        />
      </Stack>
    </>
  );
}
