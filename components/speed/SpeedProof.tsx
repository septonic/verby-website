"use client";

import { SpeedLane } from "./SpeedLane";
import { SPEED, useReducedMotion } from "./useSpeedProof";

/* The 5× glyph — the visual anchor, carrying the hero's coral→violet→amber
   trio as a clipped gradient. This is the ONLY place the trio appears. */
const FIVE_X_GRADIENT =
  "linear-gradient(105deg, #e5573f 0%, #7c5cf0 52%, #c9940a 100%)";

export function SpeedProof() {
  const reduced = useReducedMotion();

  return (
    /* Height-aware like the hero: title block up top, then the two lanes grow
       to fill the rest so there's no dead gap above/below them. */
    <section className="snap-start relative flex min-h-[100svh] flex-col overflow-hidden px-6 pb-[clamp(1.5rem,4vh,3rem)] pt-[clamp(5rem,9vh,7rem)] text-center">
      {/* Title: giant 5× (the ratio) + the insight line. The lanes below own
          the raw 40/200 figures — each surface says something distinct. */}
      <div className="relative z-10">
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

      {/* Two lanes, asymmetric, filling the remaining height (no dead gap).
          Slow lane narrow (few crawling words); wide fast lane is the show.
          Stacks to one column on narrow screens. */}
      <div className="relative z-10 mx-auto mt-[clamp(1.75rem,5vh,3.5rem)] grid w-[min(94vw,1240px)] flex-1 grid-cols-1 items-stretch gap-[clamp(0.75rem,1.5vw,1.5rem)] [max-height:26rem] md:[grid-template-columns:minmax(15rem,18rem)_1fr]">
        <SpeedLane
          variant="slow"
          eyebrow="Typing"
          metric="40 wpm"
          durationSec={SPEED.slowSec}
          reduced={reduced}
        />
        <SpeedLane
          variant="fast"
          eyebrow="With Verby"
          metric="200 wpm"
          durationSec={SPEED.fastSec}
          reduced={reduced}
        />
      </div>
    </section>
  );
}
