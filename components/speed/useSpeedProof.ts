"use client";

import { useSyncExternalStore } from "react";
import { STRIKE_COLORS } from "@/components/hero/useHeroPerformance";

/* ── The Speed Proof: one sentence makes one left→right journey. It is typed
   slowly on the left (~40 wpm) on a big lazy wave, then rips right (~200 wpm)
   on a taut flat line with coloured speed-streaks, and lands as a clean,
   readable receipt. Every timing/speed/geometry constant lives here so the
   whole feel is tunable by eye. ─────────────────────────────────────────── */

/* The flying text AND its settled receipt — long enough (~15 tokens) that the
   fast zone is a real rip, not four words. The em dash is its own token. */
export const RUN_SENTENCE =
  "Verby keeps up with every word you say — and writes it all down clean.";
export const WORDS = RUN_SENTENCE.split(" ");

export const SPEED = {
  // where the journey flips from typing to flight (fraction of the words)
  transitionFrac: 0.3, // ~4 slow-typed on the left, ~11 flying on the right

  // birth cadence — the gap before each word is produced, slow → fast,
  // smoothstepped around the transition so the left plods and the right rips.
  gapSlowMs: 560,
  gapFastMs: 140,
  gapBand: 0.16, // smoothstep half-width around transitionFrac
  initialDelayMs: 260, // beat before the first word types
  tailMs: 320, // run tail after the last word launches
  holdMs: 1800, // sit on the clean receipt before a re-entry can replay

  // typing (slow words) — laborious, each letter distinct
  charMs: 64,

  // flight (fast words)
  flyMs: 300, // how long a word takes to reach its slot
  overshoot: 1.15, // easeOutBack strength — the snap-into-place

  // the wave — the speedometer. Big & lazy on the left, taut on the right,
  // and it flattens globally as the run accelerates (rope going taut).
  waveAmpPx: 30, // max lift, far left
  waveFreq: 2.3, // wave cycles across the track width
  waveXDecay: 2.4, // amplitude envelope decay left→right (bigger = tauter right)
  waveSettleExp: 1.7, // global flatten: g(t) = (1 - p)^exp
  wavePhaseDriftHz: 0.16, // lazy undulation speed

  // speed-streaks — only past the transition, intensifying rightward
  streakMaxLenPx: 96,
  streakAlpha: 0.55,

  // pill waveform drive (0..1 energy)
  energyTyping: 0.26,
  energyPeak: 0.96,
  energyExp: 1.5, // ramp shape typing→peak

  // colour
  colors: STRIKE_COLORS, // coral / violet / amber — reused, not redefined
  inkColor: "#3f434e", // settled / slow text — matches the hero demo ink
} as const;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Classic smoothstep on [e0, e1]. */
export function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

/** easeOutBack — a small overshoot then settle, for the flight's snap. */
export function easeOutBack(x: number, s = SPEED.overshoot) {
  const c1 = s;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

/** First flying token index. */
export const transitionIndex = () =>
  Math.floor(SPEED.transitionFrac * WORDS.length);

/** The per-word production gap, in ms, at normalised position u (0..1). */
function gapAt(u: number) {
  const s = smoothstep(
    SPEED.transitionFrac - SPEED.gapBand,
    SPEED.transitionFrac + SPEED.gapBand,
    u,
  );
  return lerp(SPEED.gapSlowMs, SPEED.gapFastMs, s);
}

/** Precompute when each word is born (produced) and the total run length. */
export function buildSchedule() {
  const n = WORDS.length;
  const bornAt: number[] = [];
  let t = SPEED.initialDelayMs;
  for (let i = 0; i < n; i++) {
    bornAt.push(t);
    const u = i / (n - 1); // gap that follows word i
    t += gapAt(u);
  }
  const runMs = bornAt[n - 1] + SPEED.flyMs + SPEED.tailMs;
  return { bornAt, runMs };
}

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
