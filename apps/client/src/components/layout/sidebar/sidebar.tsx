import { Box, Divider, Paper, useComputedColorScheme } from "@mantine/core";
import { ReactNode } from "react";
import { SidebarFooter } from "./sidebar-footer";
import { SidebarTop } from "./sidebar-top";
import { SidebarHeader } from "./SidebarHeader";

export interface SidebarProps {
  rect: Omit<DOMRectReadOnly, "toJSON">;
  childrenSidebar: ReactNode;
  /**
   * Header configuration for the new SidebarHeader component.
   * If not provided, falls back to the legacy SidebarTop.
   */
  header?: {
    title: string;
    subtitle?: string;
    titleLoading?: boolean;
    subtitleLoading?: boolean;
    menu: ReactNode;
    actions?: ReactNode;
  };
}

export function Sidebar({
  rect,
  childrenSidebar,
  header,
}: SidebarProps) {
  const scheme = useComputedColorScheme();

  return (
    <Paper
      bg={scheme === "light" ? "gray.1" : "dark.8"}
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
      {header ? (
        <SidebarHeader
          title={header.title}
          subtitle={header.subtitle}
          titleLoading={header.titleLoading}
          subtitleLoading={header.subtitleLoading}
          menu={header.menu}
          actions={header.actions}
        />
      ) : (
        <SidebarTop />
      )}

      <Divider />

      <Box h={"100%"} style={{ overflow: "hidden" }}>
        {childrenSidebar}
      </Box>

      <Divider />

      <SidebarFooter rect={rect} />
    </Paper>
  );
}
