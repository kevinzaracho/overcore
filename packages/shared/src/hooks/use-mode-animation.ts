import type { MantineColorScheme } from "@mantine/core";
import { useMantineColorScheme } from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

const isBrowser = typeof window !== "undefined";

const injectBaseStyles = () => {
  if (isBrowser) {
    const styleId = "theme-switch-base-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation: none;
          mix-blend-mode: normal;
        }
      `;
      document.head.appendChild(style);
    }
  }
};

/**
 * Hook for animating color scheme transitions with a circular reveal effect.
 * Uses the View Transitions API for smooth theme switching animations.
 */
export const useModeAnimation = () => {
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    injectBaseStyles();
  }, []);

  const mantineColorScheme = useMantineColorScheme();

  const ref = useRef<
    HTMLButtonElement | HTMLInputElement | HTMLDivElement | null
  >(null);

  const setColorScheme = async (toScheme: MantineColorScheme) => {
    if (animating) {
      return;
    }

    if (
      !ref.current ||
      !document.startViewTransition ||
      toScheme === mantineColorScheme.colorScheme
    ) {
      mantineColorScheme.setColorScheme(toScheme);
      return;
    }

    setAnimating(true);

    const { top, left, width, height } = ref.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const maxRadius = Math.hypot(
      Math.max(left, window.innerWidth - left),
      Math.max(top, window.innerHeight - top)
    );

    await document.startViewTransition(() => {
      flushSync(() => {
        mantineColorScheme.setColorScheme(toScheme);
      });
    }).ready;

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "cubic-bezier(0.32, 0, 0.67, 0)",
        pseudoElement: "::view-transition-new(root)",
      }
    ).onfinish = () => {
      setAnimating(false);
    };
  };

  return {
    ref,
    setColorScheme,
  };
};
