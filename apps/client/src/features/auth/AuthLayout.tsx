import {
  alpha,
  Box,
  darken,
  Stack,
  useComputedColorScheme,
} from "@mantine/core";
import { Outlet } from "react-router";
import { AuthBackground } from "./components/AuthBackground";
import { LanguageSelector } from "@components/common/LanguageSelector";

export function AuthLayout() {
  const scheme = useComputedColorScheme("dark", {
    getInitialValueInEffect: false,
  });

  return (
    <Box
      display={"grid"}
      pos={"relative"}
      w={"100dvw"}
      h={"100dvh"}
      style={{
        overflow: "hidden",
      }}
    >
      <AuthBackground />

      {/* Language selector in top right corner */}
      <Box
        pos="absolute"
        top="1rem"
        right="1rem"
        style={{ zIndex: 100 }}
      >
        <LanguageSelector />
      </Box>

      <Box
        display={"grid"}
        w={"100%"}
        h={"100%"}
        style={(theme) => {
          return {
            overflow: "hidden",
            gridArea: "1 / 1 / 2 / 2",
            transform: "translateZ(0px)",
            backgroundImage: `linear-gradient(${
              theme.defaultGradient?.deg ?? 45
            }deg, ${darken(
              alpha(
                theme.colors[theme.defaultGradient?.from ?? 'blue']?.[
                  scheme === "light" ? 3 : 9
                ] ?? '#000',
                0.75
              ),
              0.5
            )} 0%, ${darken(
              alpha(
                theme.colors[theme.defaultGradient?.to ?? 'cyan']?.[
                  scheme === "light" ? 3 : 9
                ] ?? '#000',
                0.75
              ),
              0.5
            )} 100%)`,
          };
        }}
      >
        <Stack
          p={{ base: "md", md: "xl" }}
          justify={"center"}
          align={"center"}
          w={"100%"}
          h={"100%"}
        >
          <Outlet />
        </Stack>
      </Box>
    </Box>
  );
}
