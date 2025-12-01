/**
 * Drop Indicator
 * 
 * Visual indicator for drag and drop operations.
 * Shows a line or highlight where the dragged item will be dropped.
 * Uses Framer Motion for smooth animations.
 */

import { motion, AnimatePresence } from "framer-motion";
import { Box } from "@mantine/core";

interface DropIndicatorProps {
  /** Whether this indicator is currently shown */
  visible: boolean;
  /** Position relative to the node */
  position: "before" | "after" | "inside";
  /** Whether the drop is valid */
  isValid: boolean;
  /** Depth level for proper indentation */
  depth?: number;
}

/**
 * Line indicator for before/after positions
 */
function LineIndicator({ isValid, depth = 0 }: { isValid: boolean; depth?: number }) {
  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      exit={{ scaleX: 0, opacity: 0 }}
      transition={{ 
        duration: 0.15,
        ease: "easeOut"
      }}
      style={{
        position: "absolute",
        left: `${depth * 16 + 8}px`,
        right: "8px",
        height: "2px",
        backgroundColor: isValid 
          ? "var(--mantine-color-blue-5)" 
          : "var(--mantine-color-red-5)",
        borderRadius: "1px",
        transformOrigin: "left",
        zIndex: 10,
        pointerEvents: "none",
      }}
    >
      {/* Dot at the start of the line */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        transition={{ duration: 0.1, delay: 0.05 }}
        style={{
          position: "absolute",
          left: "-3px",
          top: "-3px",
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          backgroundColor: isValid 
            ? "var(--mantine-color-blue-5)" 
            : "var(--mantine-color-red-5)",
        }}
      />
    </motion.div>
  );
}

/**
 * Highlight indicator for inside position
 */
function InsideIndicator({ isValid }: { isValid: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "var(--mantine-radius-sm)",
        border: `2px solid ${isValid 
          ? "var(--mantine-color-blue-5)" 
          : "var(--mantine-color-red-5)"}`,
        backgroundColor: isValid 
          ? "var(--mantine-color-blue-light)" 
          : "var(--mantine-color-red-light)",
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
}

export function DropIndicator({ visible, position, isValid, depth = 0 }: DropIndicatorProps) {
  return (
    <AnimatePresence>
      {visible && position === "before" && (
        <Box
          key="indicator-before"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 0,
          }}
        >
          <LineIndicator isValid={isValid} depth={depth} />
        </Box>
      )}

      {visible && position === "after" && (
        <Box
          key="indicator-after"
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 0,
          }}
        >
          <LineIndicator isValid={isValid} depth={depth} />
        </Box>
      )}

      {visible && position === "inside" && (
        <InsideIndicator key="indicator-inside" isValid={isValid} />
      )}
    </AnimatePresence>
  );
}

/**
 * Wrapper component that shows invalid shake animation
 */
export function ShakeWrapper({ 
  children, 
  shake 
}: { 
  children: React.ReactNode; 
  shake: boolean;
}) {
  return (
    <motion.div
      animate={shake ? {
        x: [0, -4, 4, -4, 4, 0],
      } : {}}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Dragging ghost overlay
 */
export function DragGhost({
  children,
  isDragging,
}: {
  children: React.ReactNode;
  isDragging: boolean;
}) {
  return (
    <motion.div
      animate={{
        opacity: isDragging ? 0.5 : 1,
        scale: isDragging ? 0.98 : 1,
      }}
      transition={{ duration: 0.15 }}
    >
      {children}
    </motion.div>
  );
}
