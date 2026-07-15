"use client";

import { useRef } from "react";
import { Pill } from "@/components/hero/Pill";
import { Track } from "./Track";
import { RUN_SENTENCE, useReducedMotion } from "./useSpeedProof";

/* The 5× glyph — the visual anchor, carrying the hero's coral→violet→amber
   trio as a clipped gradient so the section's best colour lands first. */
const FIVE_X_GRADIENT =
  "linear-gradient(105deg, #e5573f 0%, #7c5cf0 52%, #c9940a 100%)";

export function SpeedProof() {
  const reduced = useReducedMotion();
  const energyRef = useRef(0);

  return (
    /* Height-aware like the hero: title block up top, a flexible gap, the
       full-width track + waypoint labels mid-low, the pill grounded at the
       bottom — all distributed with flex spacers so it scales to any screen. */
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden px-6 pb-[clamp(1.5rem,4vh,3rem)] pt-[clamp(2rem,7vh,5rem)] text-center">
      {/* Title: giant 5× (the ratio) + the insight line. Each surface says
          something distinct — the numbers 40/200 live only on the track. */}
      <div>
        <span
          aria-hidden="true"
          className="mx-auto block font-serif font-normal leading-[0.9] text-transparent [text-shadow:0_2px_20px_rgba(60,90,160,0.12)] text-[clamp(4.5rem,16vh,9.5rem)]"
          style={{
            backgroundImage: FIVE_X_GRADIENT,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
          }}
        >
          5×
        </span>
        <h2 className="mx-auto mt-[clamp(0.5rem,1.5vh,1.25rem)] max-w-3xl font-serif text-4xl font-normal leading-[1.1] tracking-[-0.01em] text-foreground sm:text-5xl md:text-6xl">
          <span className="sr-only">Five times. </span>Your hands were always
          the bottleneck.
        </h2>
        <p className="mx-auto mt-[clamp(0.75rem,2vh,1.5rem)] max-w-xl text-lg font-medium text-muted sm:text-xl">
          You talk as fast as you think. Verby turns it into clean text,
          wherever your cursor is.
        </p>
      </div>

      <div className="flex-[1.2]" aria-hidden />

      {/* The track — full width, given the room to sell the acceleration. */}
      <div className="track-fit">
        {reduced ? (
          /* Static fallback: the clean receipt, flat, no motion. */
          <p className="whitespace-nowrap text-left font-mono text-[clamp(11px,2.15cqw,26px)] font-bold leading-[1.5] text-[#3f434e]">
            {RUN_SENTENCE}
          </p>
        ) : (
          <div className="font-mono text-[clamp(11px,2.15cqw,26px)] font-bold leading-[1.5]">
            <Track energyRef={energyRef} />
          </div>
        )}
      </div>

      {/* Waypoint labels — the raw figures, tied to the two ends of the run.
          Same width as the track so they mark its start and finish. */}
      <div className="mx-auto mt-[clamp(0.75rem,2vh,1.5rem)] flex w-[min(94vw,1180px)] items-center justify-between font-mono text-[0.7rem] uppercase tracking-[0.14em] sm:text-xs">
        <span className="text-muted">40 wpm · typing</span>
        <span className="font-semibold text-accent">200 wpm · speaking</span>
      </div>

      <div className="flex-1" aria-hidden />

      {/* The pill — grounded low, as it lives on a real desktop. Its waveform
          is driven by the run's speed (energyRef), so it visibly speeds up
          through the flight. Own instance; the hero's pill is untouched. */}
      <div className="flex justify-center">
        <Pill energyTargetRef={reduced ? undefined : energyRef} />
      </div>
    </section>
  );
}
