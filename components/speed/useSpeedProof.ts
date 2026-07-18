"use client";

import { useSyncExternalStore } from "react";
import { STRIKE_COLORS } from "@/components/hero/useHeroPerformance";

/* ── The Speed Proof (v3): two side-by-side lanes of the SAME sentence in
   constant, endless left-to-right motion. The slow "typing" lane crawls in a
   straight line; the wide dark "speaking" lane rips at light-speed along a
   gentle arc. Clean and monochrome (the trio lives only in the 5× title).
   Every speed/geometry constant lives here for eye-tuning. ──────────────── */

/* The looping passage — a long, poem-like run that plays over and over in both
   lanes (same content; the fast lane just laps the slow one). Long enough that
   you're not watching the same short phrase repeat. */
export const LOOP_SENTENCE =
  "Your mind moves in whole sentences while your hands crawl letter by letter, so the thought escapes before you can catch it, until you simply speak, and every word arrives on the page at once, polished and clean and entirely your own";
export const WORDS = LOOP_SENTENCE.split(" ");

export const SPEED = {
  // Seconds for one copy to traverse. Decoupled so the gap is unmistakable:
  // slow crawl vs a genuine rip. Both straight lines, same text size.
  slowSec: 64, // the typing crawl (~40 wpm feel over the long passage)
  fastSec: 3.375, // the "with Verby" rip — much faster (lower = faster). 12.5% slower than the prior 3s.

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
