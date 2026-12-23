"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger delay in seconds. */
  delay?: number;
  /** Initial vertical offset in pixels. */
  y?: number;
  /** Direction of the subtle horizontal entrance. */
  x?: number;
}

/**
 * Subtle scroll-triggered fade/slide entrance used across marketing pages.
 * Automatically disabled for visitors who prefer reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  x = 0,
}: RevealProps) {
  // Always render the same markup on the server and client so hydration stays
  // deterministic. Reduced-motion preferences are handled by the root
  // `<MotionConfig reducedMotion="user">` provider.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
