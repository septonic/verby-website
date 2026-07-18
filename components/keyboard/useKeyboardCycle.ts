"use client";

import { useEffect, useRef, useState } from "react";

/* The looping trigger performance — Verby's real mechanic: DOUBLE-tap fn to
   start, SINGLE-tap fn to end. Drives the status bubble from one source of
   truth. A chained setTimeout (not setInterval) lets each beat own its hold
   and never drifts. Gated by an IntersectionObserver exactly like SpeedLane —
   zero CPU when snapped away.

   arm       → two grey fn keys jump up (the double-tap)
   recording → both fn keys turn blue in place ("Recording…")
   end       → a single grey fn key (the single tap that ends it) */

export type Phase = "arm" | "recording" | "end";

const ORDER: Phase[] = ["arm", "recording", "end"];
const HOLD: Record<Phase, number> = {
  arm: 1700, // both fn keys jump up (staggered)
  recording: 2300, // both blue; dots animate
  end: 1600, // single fn; clean text
};

export function useKeyboardCycle(reduced: boolean) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>("arm");

  // Play only while the section is on screen.
  useEffect(() => {
    if (reduced) return;
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setRunning(entry.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Advance to the next beat after the current one's hold. Re-runs per phase;
  // the cleanup clears the pending timeout when we pause (running → false).
  useEffect(() => {
    if (reduced || !running) return;
    const t = setTimeout(() => {
      setPhase((p) => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length]);
    }, HOLD[phase]);
    return () => clearTimeout(t);
  }, [phase, running, reduced]);

  // Under reduced motion, freeze on "recording" — a single still frame that
  // shows the two lit keys and the callout at once.
  return { stageRef, phase: reduced ? ("recording" as Phase) : phase, running };
}
