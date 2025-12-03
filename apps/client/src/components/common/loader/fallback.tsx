import {
  Box,
  Center,
  Group,
  MantineProvider,
  Progress,
  Stack,
  useComputedColorScheme,
  useMantineTheme,
} from "@mantine/core";
import "@mantine/core/styles.css";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { localFonts } from "@hooks/fonts/local-fonts";
import { Favicon } from "@providers/mantine/favicon";
import DecryptedText from "./decrypted-text";

export function Fallback() {
  return (
    <MantineProvider defaultColorScheme="auto">
      <Content />
    </MantineProvider>
  );
}

function Content() {
  const [showProgressBarRaw, setShowProgressBarRaw] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);

  useEffect(() => {
    const timer = showProgressBarRaw
      ? setTimeout(() => {
          setShowProgressBar(true);
        }, 3000)
      : false;

    return () => {
      if (timer !== false) {
        clearTimeout(timer);
      }
    };
  }, [showProgressBarRaw, setShowProgressBar, setShowProgressBarRaw]);

  const theme = useMantineTheme();

  const scheme = useComputedColorScheme();

  const shade =
    typeof theme.primaryShade === "object"
      ? theme.primaryShade[scheme]
      : theme.primaryShade;

  const fillColor = theme.colors[theme.primaryColor][shade];
  const fillText = theme.colors[theme.primaryColor][0];

  return (
    <Center h={"100dvh"}>
      <Stack gap={0}>
        <AnimatePresence presenceAffectsLayout>
          <Group>
            <Box component={motion.div} layout w={"2.5rem"} h={"2.5rem"}>
              <Favicon fill={fillColor} fillText={fillText} />
            </Box>

            <DecryptedText
              layout
              key={"mantine-studio"}
              style={{
                fontFamily: localFonts.dosis.fontFamily,
                fontSize: "2rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
                width: "210px",
              }}
              useOriginalCharsOnly
              maxIterations={20}
              speed={30}
              sequential
              text="Mantine Studio"
              animateOn="view"
              revealDirection="start"
              onEndReveal={() => {
                setShowProgressBarRaw(true);
              }}
            />
          </Group>

          {showProgressBar ? (
            <Box
              key={"progress"}
              component={motion.div}
              transition={{ duration: 5 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              layout
            >
              <Box mt={"1rem"}>
                <Progress value={100} animated />
              </Box>
            </Box>
          ) : null}
        </AnimatePresence>
      </Stack>
    </Center>
  );
}
