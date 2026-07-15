"use client";

import { useSyncExternalStore } from "react";
import { STRIKE_COLORS } from "@/components/hero/useHeroPerformance";

/* ── The Speed Proof (v3): two side-by-side lanes of the SAME sentence in
   constant, endless left-to-right motion. The slow "typing" lane crawls in a
   straight line; the wide dark "speaking" lane rips at light-speed along a
   gentle arc. Clean and monochrome (the trio lives only in the 5× title).
   Every speed/geometry constant lives here for eye-tuning. ──────────────── */

/* The looping sentence — the same content runs in both lanes. No trailing
   period so the separator carries the loop seam cleanly. */
export const LOOP_SENTENCE =
  "Verby keeps up with every word you say and writes it all down clean";
export const SEPARATOR = "•";
export const WORDS = LOOP_SENTENCE.split(" ");

export const SPEED = {
  // Seconds for one copy to traverse. Decoupled (NOT a literal 5×, which read
  // as "same speed") — tuned so the fast lane clearly RIPS vs a slow crawl.
  slowSec: 30, // the typing crawl
  fastSec: 3, // the speaking rip — light-speed feel (fast but still legible)

  // Arch — fast lane only. Static per-token index-sine, integer cycles so it
  // tiles the loop. Gentle so the visible window reads as one soft arc.
  fastArchAmp: 20, // px
  fastArchCycles: 1,

  // colour
  colors: STRIKE_COLORS, // coral/violet/amber — 5× TITLE gradient only
  inkColor: "#1d222f", // slow-lane label ink
  mutedColor: "#5c6478", // slow-lane crawling text
} as const;

/* Reduced-motion, the hero's way: a media-query subscription (hydration-safe —
   server says false, the client snapshot corrects it before paint). */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}
