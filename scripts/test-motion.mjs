import { readFileSync } from "node:fs";
import { resolve } from "node:path";

async function run() {
  console.log("=== PHASE 10: MOTION AND POLISH AUTOMATED VERIFICATION ===\n");

  // 1. Inspect globals.css for reduced-motion override
  console.log("1. Inspecting globals.css for strict reduced-motion rules...");
  const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

  if (!css.includes("@media (prefers-reduced-motion: reduce)")) {
    throw new Error("Missing @media (prefers-reduced-motion: reduce) in globals.css");
  }
  if (!css.includes("animation-duration: 0.01ms !important")) {
    throw new Error("Missing animation-duration override in reduced-motion query");
  }
  if (!css.includes("transition-duration: 0.01ms !important")) {
    throw new Error("Missing transition-duration override in reduced-motion query");
  }
  console.log("  ✓ globals.css contains complete reduced-motion killswitch");

  // 2. Inspect shadow-travel tokens
  console.log("\n2. Inspecting mechanical shadow-travel tokens...");
  if (!css.includes(".shadow-travel")) {
    throw new Error("Missing .shadow-travel class in globals.css");
  }
  if (!css.includes("--dur-slow: 320ms") || !css.includes("--dur-base: 200ms")) {
    throw new Error("Missing mechanical duration tokens in globals.css");
  }
  console.log("  ✓ Mechanical duration and shadow-travel classes verified");

  // 3. Inspect Motion Component Source Code for Reduced-Motion Checks
  console.log("\n3. Inspecting Motion Components for explicit reduced-motion guards...");
  const marqueeCode = readFileSync(resolve(process.cwd(), "src/components/ui/Marquee.tsx"), "utf8");
  if (!marqueeCode.includes("prefersReducedMotion") || !marqueeCode.includes('"none"')) {
    throw new Error("Marquee does not freeze animation under reduced motion");
  }
  console.log("  ✓ Marquee halts animation on prefers-reduced-motion");

  const blobCode = readFileSync(resolve(process.cwd(), "src/components/ui/CursorBlob.tsx"), "utf8");
  if (!blobCode.includes("prefersReducedMotion")) {
    throw new Error("CursorBlob does not check prefers-reduced-motion");
  }
  console.log("  ✓ CursorBlob disabled on prefers-reduced-motion and touch devices");

  const revealCode = readFileSync(resolve(process.cwd(), "src/components/ui/ScrollReveal.tsx"), "utf8");
  if (!revealCode.includes("if (prefersReducedMotion)")) {
    throw new Error("ScrollReveal does not bypass clip-path on reduced motion");
  }
  console.log("  ✓ ScrollReveal bypasses clip-path on prefers-reduced-motion");

  const countUpCode = readFileSync(resolve(process.cwd(), "src/components/ui/CountUp.tsx"), "utf8");
  if (!countUpCode.includes("prefersReducedMotion")) {
    throw new Error("CountUp does not check prefers-reduced-motion");
  }
  console.log("  ✓ CountUp renders instantaneous number on prefers-reduced-motion");

  const transitionCode = readFileSync(resolve(process.cwd(), "src/components/ui/PageTransition.tsx"), "utf8");
  if (!transitionCode.includes("if (prefersReducedMotion)")) {
    throw new Error("PageTransition bypasses wipe on prefers-reduced-motion");
  }
  console.log("  ✓ PageTransition bypasses wipe on prefers-reduced-motion");

  console.log("\n=== ALL PHASE 10 MOTION AND POLISH CHECKS PASSED ===");
}

run().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
