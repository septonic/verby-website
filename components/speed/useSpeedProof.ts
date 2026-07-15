"use client";

import { useSyncExternalStore } from "react";
import { STRIKE_COLORS } from "@/components/hero/useHeroPerformance";

/* ── The Speed Proof (v2): two side-by-side lanes of the SAME sentence in
   constant, endless motion — slow in the typing lane (40 wpm), 5× faster in
   the speaking lane (200 wpm), so the fast lane visibly laps the slow one.
   No one-shot, no settled end state: it's alive whenever it's on screen.
   Every timing/speed/geometry constant lives here for eye-tuning. ───────── */

/* The looping sentence — the same content runs in both lanes. No trailing
   period so the separator carries the loop seam cleanly. */
export const LOOP_SENTENCE =
  "Verby keeps up with every word you say and writes it all down clean";
export const SEPARATOR = "•";
export const WORDS = LOOP_SENTENCE.split(" ");

export const SPEED = {
  // seconds for the SLOW lane to travel one copy; fast lane = this ÷ ratio
  loopSlowSec: 24,
  speedRatio: 5, // speaking is exactly 5× the typing speed (the visible 5×)

  // arch — the text's own baseline undulates (index-based sine, integer
  // `cycles` so it tiles seamlessly across the -50% loop). Amp in px.
  slowAmp: 5, // gentle, near-flat crawl
  slowCycles: 1,
  fastAmp: 15, // more character in the wide lane
  fastCycles: 2,

  // entry-rip (fast lane leading edge) + soft edge fades (both lanes)
  ripBandPct: 22, // width of the leading-edge rip band, % of the card
  edgeFadePx: 56, // soft fade at each end (hides the loop seam)

  // colour
  colors: STRIKE_COLORS, // coral / violet / amber — reused, not redefined
  inkColor: "#3f434e", // settled ink — matches the hero demo
  slowColor: "#9aa0ad", // the plain grey "before" of the typing lane
} as const;

/** Fast lane duration (seconds) — the 5× differential. */
export const loopFastSec = SPEED.loopSlowSec / SPEED.speedRatio;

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
