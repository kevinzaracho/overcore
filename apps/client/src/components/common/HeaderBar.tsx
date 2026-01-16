/**
 * HeaderBar - Reusable header component
 *
 * A flexible header bar with:
 * - Back button (customizable icon, tooltip, and link)
 * - Title section (optional subtitle + main title with truncation)
 * - Actions section (any ReactNode children)
 */

import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  ActionIcon,
  Box,
  Group,
  Skeleton,
  Text,
  Tooltip,
  type TextProps,
} from "@mantine/core";
import { useResizeObserver } from "@mantine/hooks";
import { IconArrowLeft } from "@tabler/icons-react";

/**
 * TruncatedText - Text component that shows tooltip only when text is truncated
 */
interface TruncatedTextProps extends TextProps {
  /** Text content */
  children: string;
}

function TruncatedText({ children, ...props }: TruncatedTextProps) {
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [ref, rect] = useResizeObserver();

  // Check overflow whenever size changes
  useEffect(() => {
    const element = ref.current;
    if (element) {
      setIsOverflowing(element.scrollWidth > element.clientWidth);
    }
  }, [ref, rect.width, children]);

  return (
    <Tooltip label={children} openDelay={500} disabled={!isOverflowing}>
      <Text ref={ref} truncate="end" {...props}>
        {children}
      </Text>
    </Tooltip>
  );
}

export interface HeaderBarBackProps {
  /** Tooltip label for the back button */
  tooltip: string;
  /** Link destination */
  to: string;
  /** Custom icon (defaults to IconArrowLeft) */
  icon?: ReactNode;
}

export interface HeaderBarTitleProps {
  /** Main title text */
  text: string;
  /** Show skeleton loading state */
  loading?: boolean;
  /** Extra element to display next to the title (e.g., badge) */
  extra?: ReactNode;
}

export interface HeaderBarSubtitleProps {
  /** Subtitle text (dimmed, smaller) */
  text: string;
  /** Show skeleton loading state */
  loading?: boolean;
}

export interface HeaderBarProps {
  /** Back button configuration */
  back: HeaderBarBackProps;
  /** Main title configuration */
  title: HeaderBarTitleProps;
  /** Optional subtitle (displayed above title, dimmed) */
  subtitle?: HeaderBarSubtitleProps;
  /** Action buttons/elements to display on the right */
  children?: ReactNode;
}

export function HeaderBar({
  back,
  title,
  subtitle,
  children,
}: HeaderBarProps) {
  return (
    <Group
      w="100%"
      display="grid"
      style={{ gridTemplateColumns: "auto 1fr auto", overflow: "hidden" }}
    >
      {/* Back button */}
      <Tooltip label={back.tooltip}>
        <ActionIcon
          component={Link}
          to={back.to}
          size="md"
          variant="subtle"
        >
          {back.icon ?? <IconArrowLeft size="1rem" />}
        </ActionIcon>
      </Tooltip>

      {/* Title section */}
      <Box style={{ overflow: "hidden", minWidth: 0 }}>
        {subtitle && (
          <Skeleton visible={subtitle.loading ?? false}>
            <TruncatedText c="dimmed" size="xs" fw={600}>
              {subtitle.text}
            </TruncatedText>
          </Skeleton>
        )}

        <Skeleton visible={title.loading ?? false}>
          <Group gap="xs" wrap="nowrap" style={{ overflow: "hidden" }}>
            <TruncatedText size="lg" fw={700}>
              {title.text}
            </TruncatedText>
            {title.extra}
          </Group>
        </Skeleton>
      </Box>

      {/* Actions */}
      {children && (
        <Group gap="xs" wrap="nowrap">
          {children}
        </Group>
      )}
    </Group>
  );
}
