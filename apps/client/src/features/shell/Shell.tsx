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
import { Sidebar } from "../sidebar/sidebar";

export function Shell({
  sidebar,
  children,
  aside,
}: {
  sidebar?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const [refContent, rect] = useResizeObserver();

  const rectDeferred = useDeferredValue(rect);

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
          transform: showSidebar ? "translateX(0)" : "translateX(-22rem)",
        }}
        pos={"fixed"}
        left={0}
        top={0}
        bottom={0}
        w={"22rem"}
        h={"100%"}
      >
        <Sidebar rect={rectDeferred} childrenSidebar={sidebar} />
      </Box>

      <Box ml={showSidebar ? "22rem" : 0} mr={aside && showAside ? "22rem" : 0}>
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
            w={"22rem"}
            withBorder
            radius={0}
            style={{
              borderRight: "none",
              borderTop: "none",
              borderBottom: "none",
              overflow: "hidden",
              transform: showAside ? "translateX(0)" : "translateX(22rem)",
            }}
          >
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
