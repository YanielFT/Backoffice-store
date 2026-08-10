"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

type AnimatedCollapseProps = {
  isVisible: boolean;
  children: ReactNode;
  className?: string;
  duration?: number;
};

export default function AnimatedCollapse({
  isVisible,
  children,
  className = "overflow-hidden",
  duration = 0.2,
}: AnimatedCollapseProps) {
  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration, ease: "easeInOut" }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
