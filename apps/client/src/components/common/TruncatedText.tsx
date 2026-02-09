/**
 * TruncatedText - Text component that shows tooltip only when text is truncated.
 *
 * Monitors the element width and displays a tooltip with the full text
 * when it overflows its container.
 */

import { useEffect, useState, type ReactNode } from "react";
import { Text, Tooltip, type TextProps } from "@mantine/core";
import { useResizeObserver } from "@mantine/hooks";

export interface TruncatedTextProps extends TextProps {
  /** Text content */
  children: string;
}

export function TruncatedText({ children, ...props }: TruncatedTextProps) {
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
