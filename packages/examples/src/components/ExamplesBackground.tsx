import { Box } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { useMemo } from "react";
import { AutoScrollExamples } from "./AutoScrollExamples";

export function ExamplesBackground() {
  const isMd = useMediaQuery("(min-width: 62em)", undefined, {
    getInitialValueInEffect: false,
  });
  const isLg = useMediaQuery("(min-width: 75em)", undefined, {
    getInitialValueInEffect: false,
  });

  const layout = useMemo(() => {
    if (isLg) return 3;

    if (isMd) return 2;

    return 1;
  }, [isLg, isMd]);

  return (
    <Box
      w={"100%"}
      h={"100%"}
      style={{
        overflow: "hidden",
        gridArea: "1 / 1 / 2 / 2",
      }}
    >
      {layout === 1 ? (
        <Box
          w={"100%"}
          h={"100%"}
          style={(theme) => {
            return {
              overflow: "hidden",
              gridTemplateColumns: "1fr",
              gridArea: "1 / 1 / 2 / 2",
              gap: theme.spacing.md,
              filter: "drop-shadow(0px 2px 8px rgba(0, 0, 0, 0.75))",
            };
          }}
          p={"md"}
        >
          <Box
            w={"100%"}
            h={"100%"}
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              filter: "blur(0.15rem)",
              transform: "translateX(50%) scale(2)",
            }}
          >
            <AutoScrollExamples />
          </Box>
        </Box>
      ) : null}

      {layout === 2 ? (
        <Box
          display={"grid"}
          w={"100%"}
          h={"100%"}
          style={(theme) => {
            return {
              overflow: "hidden",
              gridTemplateColumns: "1fr 1fr",
              gridArea: "1 / 1 / 2 / 2",
              gap: theme.spacing.md,
              filter: "drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.5))",
            };
          }}
          p={"xl"}
        >
          <Box
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              filter: "blur(0.5rem)",
              transform: "translateX(5%)",
            }}
            w={"100%"}
            h={"100%"}
          >
            <AutoScrollExamples startFrom="bottom" />
          </Box>

          <Box
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              scale: 1.5,
              translate: "-30% 0",
            }}
            w={"100%"}
            h={"100%"}
          >
            <AutoScrollExamples />
          </Box>
        </Box>
      ) : null}

      {layout === 3 ? (
        <Box
          display={"grid"}
          w={"100%"}
          h={"100%"}
          style={(theme) => {
            return {
              overflow: "hidden",
              gridTemplateColumns: "1fr 1fr 1fr",
              gridArea: "1 / 1 / 2 / 2",
              gap: theme.spacing.md,
              filter: "drop-shadow(0px 2px 6px rgba(0, 0, 0, 0.5))",
            };
          }}
          p={"xl"}
        >
          <Box
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              transform: "translateX(5%)",
              filter: "blur(0.5rem)",
            }}
            w={"100%"}
            h={"100%"}
          >
            <AutoScrollExamples startFrom="bottom" />
          </Box>

          <Box
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              scale: 1.5,
              translate: "0 0",
            }}
            w={"100%"}
            h={"100%"}
          >
            <AutoScrollExamples />
          </Box>

          <Box
            style={{
              overflow: "hidden",
              zIndex: 0,
              willChange: "transform",
              scale: 2.5,
              translate: "75% 0",
              filter: "blur(0.15rem)",
            }}
            w={"100%"}
            h={"100%"}
          >
            <AutoScrollExamples startFrom="middle" />
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}
