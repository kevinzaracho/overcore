import { Box, Divider, Paper, useComputedColorScheme } from "@mantine/core";
import { ReactNode } from "react";
import { SidebarFooter } from "./sidebar-footer";
import { SidebarTop } from "./sidebar-top";

export function Sidebar({
  rect,
  childrenSidebar,
}: {
  rect: Omit<DOMRectReadOnly, "toJSON">;
  childrenSidebar: ReactNode;
}) {
  const scheme = useComputedColorScheme();

  return (
    <Paper
      bg={scheme === "light" ? "gray.1" : "dark.8"}
      withBorder
      radius={0}
      display={"grid"}
      style={{
        gridTemplateRows: "auto auto 1fr auto auto",
        borderLeft: "none",
        borderTop: "none",
        borderBottom: "none",
        overflow: "hidden",
      }}
      pos={"fixed"}
      w={"100%"}
      h={"100%"}
    >
      <SidebarTop />

      <Divider />

      <Box h={"100%"} style={{ overflow: "hidden" }}>
        {childrenSidebar}
      </Box>

      <Divider />

      <SidebarFooter rect={rect} />
    </Paper>
  );
}
