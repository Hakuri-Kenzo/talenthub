"use client";

import { MotionConfig, motion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

let hasNavigated = false;

/** Fades between pages, but never hides the first page while scripts load. */
export function PageTransition({ children }: { children: ReactNode }) {
  const [animate] = useState(() => hasNavigated);
  useEffect(() => {
    hasNavigated = true;
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.28 }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}
