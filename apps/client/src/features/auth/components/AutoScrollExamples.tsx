import { Box } from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { Examples } from "@features/examples/components/examples";

export function AutoScrollExamples({
  startFrom = "top",
}: {
  startFrom?: "top" | "bottom" | "middle";
}) {
  const refExamples = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = refExamples.current;
    if (!el) return;

    const block = (e: Event) => e.preventDefault();

    el.addEventListener("wheel", block, { passive: false });
    el.addEventListener("touchmove", block, { passive: false });

    const blockKeys = (e: KeyboardEvent) => {
      const blockedKeys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        "Tab",
        " ",
      ];

      if (blockedKeys.includes(e.key)) {
        e.preventDefault();
      }
    };

    el.addEventListener("keydown", blockKeys);

    const blockAuxClick = (e: MouseEvent) => {
      if (e.button === 1) e.preventDefault();
    };
    el.addEventListener("auxclick", blockAuxClick);

    return () => {
      el.removeEventListener("wheel", block);
      el.removeEventListener("touchmove", block);
      el.removeEventListener("keydown", blockKeys);
      el.removeEventListener("auxclick", blockAuxClick);
    };
  }, []);

  useEffect(() => {
    if (!refExamples.current) return;

    if (ready) return;

    const prepareScroll = () => {
      if (!refExamples.current) return;

      if (startFrom === "bottom") {
        refExamples.current.scrollTop = refExamples.current.scrollHeight;
      }

      if (startFrom === "middle") {
        refExamples.current.scrollTop =
          (refExamples.current.scrollHeight -
            refExamples.current.clientHeight) /
          2;
      }
    };

    prepareScroll();

    queueMicrotask(() => setReady(true));
  }, [ready, startFrom]);

  useEffect(() => {
    if (!ready) return;

    if (!refExamples.current) return;

    const el = refExamples.current;

    let scrollDirection = 1;
    const scrollSpeed = 22; // pixels per second
    let animationFrame: number | null = null;
    let lastTimestamp: number | null = null;
    let currentPosition = el.scrollTop;

    const autoScroll = (timestamp: number) => {
      if (!el) return;

      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
        animationFrame = requestAnimationFrame(autoScroll);
        return;
      }

      const deltaSeconds = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      currentPosition += scrollDirection * scrollSpeed * deltaSeconds;

      const maxScroll = el.scrollHeight - el.clientHeight;

      if (currentPosition >= maxScroll && scrollDirection === 1) {
        currentPosition = maxScroll;
        scrollDirection = -1;
      } else if (currentPosition <= 0 && scrollDirection === -1) {
        currentPosition = 0;
        scrollDirection = 1;
      }

      el.scrollTop = currentPosition;

      animationFrame = requestAnimationFrame(autoScroll);
    };

    animationFrame = requestAnimationFrame(autoScroll);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [ready]);

  return (
    <Box
      w="100%"
      h="100%"
      ref={refExamples}
      style={{
        overflowY: "auto",
        pointerEvents: "none",
        willChange: "transform",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
      tabIndex={0}
    >
      <Examples showcase />
    </Box>
  );
}
