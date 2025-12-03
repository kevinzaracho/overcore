import { ActionIcon, Box, Group, Text, Textarea } from "@mantine/core";
import { IconArrowUp, IconSparkles } from "@tabler/icons-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { estimateReadingTimeMs } from "@lib/utils/estimateReadingTimeMs";

export function BottomAITextarea() {
  const [text, setText] = useState("");

  return (
    <Box pos={"relative"}>
      <Textarea
        styles={(theme) => {
          return {
            input: {
              padding: `${theme.spacing.xs} ${theme.spacing.xs}`,
            },
          };
        }}
        size="md"
        autosize
        minRows={5}
        maxRows={20}
        value={text}
        onChange={(event) => setText(event.currentTarget.value)}
      />

      <Box
        style={{
          pointerEvents: "none",
        }}
        pos={"absolute"}
        top={0}
        left={0}
        opacity={!text ? 1 : 0}
        m={1}
      >
        <Placeholder />
      </Box>

      <Box
        style={{
          pointerEvents: "none",
        }}
        pos={"absolute"}
        bottom={0}
        left={0}
        right={0}
        p={"xs"}
      >
        <Group justify="space-between">
          <Group c={"dimmed"} gap={"xs"}>
            <IconSparkles size={"1rem"} />

            <Text size="sm" c={"inherit"}>
              Powered by AI
            </Text>
          </Group>

          <ActionIcon
            size={"lg"}
            variant="gradient"
            style={{ pointerEvents: "auto" }}
          >
            <IconArrowUp size={"1rem"} />
          </ActionIcon>
        </Group>
      </Box>
    </Box>
  );
}

const aiPlaceholdersRaw = [
  "Create a dashboard showing monthly revenue, active users, and a recent activity table.",
  "Build a settings panel with sections for profile information, billing, and API keys.",
  "Generate a responsive landing page with a hero, a features grid, and a testimonials section.",
  "Create a user management page with a searchable table and an invite-user modal.",
  "Design an onboarding flow with a welcome step, a form step, and a confirmation screen.",
];

const aiPlaceholders = aiPlaceholdersRaw.sort(() => Math.random() - 0.5);

function Placeholder() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const getNextIndexAndMsTimeout = useCallback(() => {
    const nextIndex = (currentIndex + 1) % aiPlaceholders.length;

    const nextText = aiPlaceholders[nextIndex];

    const estimatedMs = estimateReadingTimeMs(nextText);

    return setInterval(() => {
      setCurrentIndex((index) => (index + 1) % aiPlaceholders.length);
    }, estimatedMs);
  }, [currentIndex]);

  useEffect(() => {
    const timer = getNextIndexAndMsTimeout();

    return () => {
      clearInterval(timer);
    };
  }, [getNextIndexAndMsTimeout]);

  return (
    <Box
      w={"100%"}
      style={{ overflow: "hidden", minHeight: "1.5rem" }}
      py={"xs"}
      px={"xs"}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <Text c={"dimmed"}>{aiPlaceholders[currentIndex]}</Text>
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}
