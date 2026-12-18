"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface RevealProps {
  children: ReactNode;
  /** Stagger position (60ms steps, capped at 6 per plan §5). */
  index?: number;
  className?: string;
}

/** Subtle transform entrance. Content stays visible in the server render. */
export function Reveal({ children, index = 0, className }: RevealProps) {
  return (
    <motion.div
      className={`ed-reveal ${className ?? ""}`}
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "-64px" }}
      transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
