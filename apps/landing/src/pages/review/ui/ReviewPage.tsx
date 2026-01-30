/**
 * Review Page Component
 * 
 * Experience feedback page shown after logout.
 * Users can rate their experience with emoticon-based options.
 */

import { useState } from "react";
import { Box, Container, Title, Text, Stack, UnstyledButton, Group, Paper } from "@mantine/core";
import {
  IconMoodCrazyHappy,
  IconMoodSmile,
  IconMoodEmpty,
  IconMoodSad,
  IconCheck,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { API_URL, APP_URL } from "@/shared/config";

type Rating = "gold" | "happy" | "meh" | "sad";

interface RatingOption {
  value: Rating;
  icon: Icon;
  labelKey: string;
  color: string;
  hoverColor: string;
}

const RATING_OPTIONS: RatingOption[] = [
  {
    value: "gold",
    icon: IconMoodCrazyHappy,
    labelKey: "review.foundGold",
    color: "var(--mantine-color-yellow-6)",
    hoverColor: "var(--mantine-color-yellow-5)",
  },
  {
    value: "happy",
    icon: IconMoodSmile,
    labelKey: "review.happy",
    color: "var(--mantine-color-green-6)",
    hoverColor: "var(--mantine-color-green-5)",
  },
  {
    value: "meh",
    icon: IconMoodEmpty,
    labelKey: "review.meh",
    color: "var(--mantine-color-gray-6)",
    hoverColor: "var(--mantine-color-gray-5)",
  },
  {
    value: "sad",
    icon: IconMoodSad,
    labelKey: "review.sad",
    color: "var(--mantine-color-red-6)",
    hoverColor: "var(--mantine-color-red-5)",
  },
];

export function ReviewPage() {
  const { t } = useTranslation("landing");
  const [selectedRating, setSelectedRating] = useState<Rating | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hoveredRating, setHoveredRating] = useState<Rating | null>(null);

  const handleRatingSelect = async (rating: Rating) => {
    if (isSubmitting || isSubmitted) return;

    setSelectedRating(rating);
    setIsSubmitting(true);

    try {
      await fetch(`${API_URL}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rating }),
        credentials: "include",
      });

      setIsSubmitted(true);

      // Redirect to landing after a short delay
      setTimeout(() => {
        window.location.href = APP_URL;
      }, 2000);
    } catch {
      // Silently fail - we don't want to block the user
      setIsSubmitted(true);
      setTimeout(() => {
        window.location.href = APP_URL;
      }, 2000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))",
      }}
    >
      <Container size="sm">
        <AnimatePresence mode="wait">
          {!isSubmitted ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <Paper radius="lg" p="xl" withBorder>
                <Stack align="center" gap="xl">
                  <Stack align="center" gap="xs">
                    <Title order={2} ta="center">
                      {t("review.greeting")}
                    </Title>
                    <Text size="lg" c="dimmed" ta="center">
                      {t("review.question")}
                    </Text>
                  </Stack>

                  <Group gap="lg" justify="center">
                    {RATING_OPTIONS.map((option) => {
                      const Icon = option.icon;
                      const isHovered = hoveredRating === option.value;
                      const isSelected = selectedRating === option.value;

                      return (
                        <UnstyledButton
                          key={option.value}
                          onClick={() => handleRatingSelect(option.value)}
                          onMouseEnter={() => setHoveredRating(option.value)}
                          onMouseLeave={() => setHoveredRating(null)}
                          disabled={isSubmitting}
                          style={{
                            opacity: isSubmitting && !isSelected ? 0.5 : 1,
                            cursor: isSubmitting ? "default" : "pointer",
                          }}
                        >
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Stack align="center" gap="xs">
                              <Box
                                style={{
                                  padding: 16,
                                  borderRadius: "50%",
                                  background: isHovered || isSelected
                                    ? option.hoverColor
                                    : "transparent",
                                  transition: "background 0.2s ease",
                                }}
                              >
                                <Box
                                  style={{
                                    color: option.color,
                                    transition: "transform 0.2s ease",
                                    transform: isHovered ? "scale(1.1)" : "scale(1)",
                                  }}
                                >
                                  <Icon size={48} stroke={1.5} />
                                </Box>
                              </Box>
                              <Text
                                size="sm"
                                fw={500}
                                c={isHovered || isSelected ? option.color : "dimmed"}
                                style={{ transition: "color 0.2s ease" }}
                              >
                                {t(option.labelKey)}
                              </Text>
                            </Stack>
                          </motion.div>
                        </UnstyledButton>
                      );
                    })}
                  </Group>
                </Stack>
              </Paper>
            </motion.div>
          ) : (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <Paper radius="lg" p="xl" withBorder>
                <Stack align="center" gap="md">
                  <Box
                    style={{
                      padding: 16,
                      borderRadius: "50%",
                      background: "var(--mantine-color-green-1)",
                    }}
                  >
                    <IconCheck
                      size={48}
                      stroke={2}
                      style={{ color: "var(--mantine-color-green-6)" }}
                    />
                  </Box>
                  <Title order={2} ta="center">
                    {t("review.thanksTitle")}
                  </Title>
                  <Text size="lg" c="dimmed" ta="center">
                    {t("review.thanksMessage")}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {t("review.redirecting")}
                  </Text>
                </Stack>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </Box>
  );
}
