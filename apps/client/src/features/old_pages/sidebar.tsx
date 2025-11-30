import { Box, useTree } from "@mantine/core";
import { useLocation } from "react-router";
import { SidebarExplore } from "./sidebar-explore";
import { SidebarEditor } from "./view/editor";

export function PagesSidebar() {
  const location = useLocation();

  const inEditor = location.pathname.startsWith("/editor");

  const tree = useTree();

  return (
    <>
      <Box
        display={"grid"}
        h={"100%"}
        style={{ overflow: "hidden", gridTemplateRows: "1fr" }}
      >
        {!inEditor ? <SidebarExplore tree={tree} /> : null}
        {inEditor ? <SidebarEditor /> : null}
      </Box>
    </>
  );
}
