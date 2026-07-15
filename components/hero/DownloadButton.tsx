"use client";

import { motion, useReducedMotion } from "motion/react";

/* Primary CTA — the app's own slate-blue brand token (--accent), with the
   app's button-shadow language (inset top highlight + soft blue depth).
   Placeholder link until there's a hosted build. */

function AppleLogo({ className }: { className?: string }) {
  // Apple glyph — Font Awesome 6 Free (CC BY 4.0), path unmodified.
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

/* Lift/bounce on hover — playful but restrained; a lightly underdamped
   spring gives the settle a single soft bounce. */
const hoverSpring = { type: "spring" as const, stiffness: 400, damping: 12 };

export function DownloadButton({ size = "lg" }: { size?: "sm" | "lg" }) {
  const reduced = useReducedMotion();
  const sizing =
    size === "sm"
      ? "gap-1.5 px-4 py-2 text-[13px]"
      : "gap-2.5 px-7 py-3.5 text-[15px]";
  return (
    <motion.a
      href="#"
      whileHover={reduced ? undefined : { y: size === "sm" ? -3 : -6 }}
      whileTap={reduced ? undefined : { y: -1, scale: 0.97 }}
      transition={hoverSpring}
      className={`inline-flex items-center rounded-full bg-accent font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_20px_rgba(60,90,160,0.28)] transition-shadow duration-200 hover:bg-accent-hover hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_12px_34px_rgba(60,90,160,0.38)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${sizing}`}
    >
      <AppleLogo className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} />
      Download for macOS
    </motion.a>
  );
}
