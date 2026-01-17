import {
  ActionIcon,
  alpha,
  Box,
  Center,
  Paper,
  useComputedColorScheme,
} from "@mantine/core";
import { useMediaQuery, useResizeObserver } from "@mantine/hooks";
import { IconGripVertical } from "@tabler/icons-react";
import { ReactNode, useDeferredValue, useMemo, useState } from "react";
import { Sidebar, SidebarProps } from "../sidebar/sidebar";
import { ResizeHandle } from "./ResizeHandle";
import { useResizablePanel } from "@hooks/useResizablePanel";

// Constants for panel sizing (in pixels)
const MIN_PANEL_WIDTH = 352; // 22rem
const MAX_PANEL_WIDTH = 640; // 40rem
const DEFAULT_PANEL_WIDTH = 352; // 22rem

export interface ShellProps {
  sidebar?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
  /** Header configuration for the sidebar. If provided, uses new SidebarHeader. */
  sidebarHeader?: SidebarProps["header"];
}

export function Shell({
  sidebar,
  children,
  aside,
  sidebarHeader,
}: ShellProps) {
  const [refContent, rect] = useResizeObserver();

  const rectDeferred = useDeferredValue(rect);

  // Resizable panels
  const {
    width: leftPanelWidth,
    isResizing: isResizingLeft,
    startResizing: startResizingLeft,
    resetWidth: resetLeftWidth,
  } = useResizablePanel({
    minWidth: MIN_PANEL_WIDTH,
    maxWidth: MAX_PANEL_WIDTH,
    defaultWidth: DEFAULT_PANEL_WIDTH,
    storageKey: "overcore-left-panel-width",
    side: "left",
  });

  const {
    width: rightPanelWidth,
    isResizing: isResizingRight,
    startResizing: startResizingRight,
    resetWidth: resetRightWidth,
  } = useResizablePanel({
    minWidth: MIN_PANEL_WIDTH,
    maxWidth: MAX_PANEL_WIDTH,
    defaultWidth: DEFAULT_PANEL_WIDTH,
    storageKey: "overcore-right-panel-width",
    side: "right",
  });

  const queryIsSm = `(min-width: ${20 + 22 * 2}rem)`;

  const isSm = useMediaQuery(queryIsSm, undefined, {
    getInitialValueInEffect: false,
  });

  const [currentSidebar, setCurrentSidebar] = useState<"left" | "right">(
    "left"
  );

  const showSidebar = (() => {
    if (isSm) {
      return true;
    }

    if (!isSm) {
      return currentSidebar === "left";
    }

    return false;
  })();

  const showAside = (() => {
    if (isSm) {
      return true;
    }

    if (!isSm) {
      return currentSidebar === "right";
    }

    return false;
  })();

  const buttonSidebar = useMemo(() => {
    return (
      <Center h={"100%"}>
        <ActionIcon
          onClick={() => {
            setCurrentSidebar((prev) => (prev === "left" ? "right" : "left"));
          }}
          size={"xl"}
          w={"auto"}
          h={"auto"}
          color="bright"
          variant="default"
          bg={alpha("bright", 0.1)}
          style={{
            paddingInline: "0rem",
            paddingBlock: "1rem",
            backdropFilter: "blur(10px)",
          }}
        >
          <IconGripVertical size={"2rem"} />
        </ActionIcon>
      </Center>
    );
  }, []);

  const scheme = useComputedColorScheme();

  return (
    <>
      <Box
        style={{
          gridTemplateRows: "auto auto auto 1fr auto auto",
          borderLeft: "none",
          borderTop: "none",
          borderBottom: "none",
          overflow: "hidden",
          transform: showSidebar ? "translateX(0)" : `translateX(-${leftPanelWidth}px)`,
        }}
        pos={"fixed"}
        left={0}
        top={0}
        bottom={0}
        w={leftPanelWidth}
        h={"100%"}
      >
        <Sidebar rect={rectDeferred} childrenSidebar={sidebar} header={sidebarHeader} />
        {isSm && (
          <ResizeHandle
            side="right"
            onMouseDown={startResizingLeft}
            onDoubleClick={resetLeftWidth}
            isResizing={isResizingLeft}
          />
        )}
      </Box>

      <Box ml={showSidebar ? leftPanelWidth : 0} mr={aside && showAside ? rightPanelWidth : 0}>
        <Box ref={refContent} pos={"relative"}>
          {children}
        </Box>
      </Box>

      {aside ? (
        <>
          <Paper
            bg={scheme === "light" ? "gray.1" : "dark.8"}
            pos={"fixed"}
            right={0}
            top={0}
            bottom={0}
            w={rightPanelWidth}
            radius={0}
            style={{
              borderRight: "none",
              borderTop: "none",
              borderBottom: "none",
              overflow: "hidden",
              transform: showAside ? "translateX(0)" : `translateX(${rightPanelWidth}px)`,
            }}
          >
            {isSm && (
              <ResizeHandle
                side="left"
                onMouseDown={startResizingRight}
                onDoubleClick={resetRightWidth}
                isResizing={isResizingRight}
              />
            )}
            <Box
              pos={"relative"}
              w={"100%"}
              h={"100%"}
              style={{ overflow: "hidden" }}
            >
              {aside}
            </Box>
          </Paper>
        </>
      ) : null}

      {!isSm && aside ? (
        <>
          <Box
            top={0}
            bottom={0}
            pos={"fixed"}
            p={"0.5rem"}
            {...(currentSidebar === "left" ? { left: "-5rem" } : {})}
            {...(currentSidebar === "right" ? { left: 0 } : {})}
          >
            {buttonSidebar}
          </Box>

          <Box
            top={0}
            bottom={0}
            pos={"fixed"}
            p={"0.5rem"}
            {...(currentSidebar === "right" ? { right: "-5rem" } : {})}
            {...(currentSidebar === "left" ? { right: 0 } : {})}
          >
            {buttonSidebar}
          </Box>
        </>
      ) : null}
    </>
  );
}
