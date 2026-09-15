"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export function FloatingShapes() {
  const shouldReduceMotion = useReducedMotion();

  // If reduced motion is requested, render static decorative shapes without motion
  if (shouldReduceMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-12 right-16 h-48 w-48 border-3 border-ink opacity-15 rotate-12 bg-acid/20" />
        <div className="absolute top-44 right-64 h-32 w-32 rounded-full border-3 border-dashed border-ink opacity-15" />
        <div className="absolute -bottom-8 right-24 h-40 w-40 border-3 border-ink opacity-15 rotate-45 bg-electric/15" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Shape 1: Large Acid Geometric Star / Polygon rotating top-right */}
      <motion.div
        className="absolute -top-10 right-4 sm:right-16 h-64 w-64 sm:h-96 sm:w-96"
        animate={{
          rotate: [0, 360],
          y: [0, -18, 0],
          x: [0, 12, 0],
        }}
        transition={{
          rotate: { duration: 32, repeat: Infinity, ease: "linear" },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
          x: { duration: 9, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full opacity-20 text-acid fill-current stroke-ink"
          style={{ strokeWidth: 3 }}
        >
          {/* 8-pointed neo-brutalist star */}
          <polygon points="100,10 120,70 185,75 135,115 150,180 100,140 50,180 65,115 15,75 80,70" />
        </svg>
      </motion.div>

      {/* Shape 2: Dotted / Dashed Wireframe Ring floating counter-clockwise */}
      <motion.div
        className="absolute top-28 right-40 sm:right-96 h-44 w-44 sm:h-64 sm:w-64 rounded-full border-3 border-dashed border-ink opacity-15 bg-paper-dark/30"
        animate={{
          rotate: [360, 0],
          y: [0, 20, 0],
          scale: [1, 1.04, 1],
        }}
        transition={{
          rotate: { duration: 40, repeat: Infinity, ease: "linear" },
          y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 6, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      {/* Shape 3: Electric Tilted Diamond / Square floating with shadow */}
      <motion.div
        className="absolute top-1/2 right-12 sm:right-32 h-28 w-28 sm:h-40 sm:w-40 border-3 border-ink bg-electric/15 opacity-25 shadow-[4px_4px_0_0_var(--color-ink)]"
        animate={{
          rotate: [45, 225, 405],
          y: [0, -25, 0],
          x: [0, -15, 0],
        }}
        transition={{
          rotate: { duration: 28, repeat: Infinity, ease: "linear" },
          y: { duration: 6.5, repeat: Infinity, ease: "easeInOut" },
          x: { duration: 8.5, repeat: Infinity, ease: "easeInOut" },
        }}
      />

      {/* Shape 4: Brutalist Cross / Plus Symbol */}
      <motion.div
        className="absolute top-16 right-4 sm:right-72 h-16 w-16 sm:h-24 sm:w-24"
        animate={{
          rotate: [0, -180, -360],
          y: [0, 14, 0],
        }}
        transition={{
          rotate: { duration: 24, repeat: Infinity, ease: "linear" },
          y: { duration: 5, repeat: Infinity, ease: "easeInOut" },
        }}
      >
        <div className="relative h-full w-full opacity-20">
          <div className="absolute top-0 left-1/3 h-full w-1/3 bg-ink border-2 border-ink" />
          <div className="absolute top-1/3 left-0 h-1/3 w-full bg-ink border-2 border-ink" />
        </div>
      </motion.div>

      {/* Shape 5: Subtle Radial Acid Glow in the center of the movement */}
      <div
        className="pointer-events-none absolute -right-8 top-12 h-72 w-72 sm:h-[420px] sm:w-[420px] rounded-full opacity-20 [background:radial-gradient(circle_at_center,var(--color-acid)_0%,transparent_70%)]"
      />
    </div>
  );
}
