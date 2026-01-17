/**
 * Framer Motion animation variants
 * 
 * Shared animation presets for consistent motion across sections.
 */

import type { Variants } from "framer-motion";

/**
 * Container variants for staggered children animations
 */
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

/**
 * Fade up animation for list items
 */
export const fadeUpItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5 } 
  },
};

/**
 * Create stagger container with custom delay
 */
export function createStaggerContainer(staggerDelay: number = 0.1): Variants {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: staggerDelay },
    },
  };
}
