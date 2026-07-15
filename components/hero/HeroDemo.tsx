"use client";

import { memo } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Pill } from "./Pill";
import {
  REDUCED_FALLBACK_TEXT,
  TIMING,
  useHeroPerformance,
  type WordState,
} from "./useHeroPerformance";

/* The reflow spring — what makes a deleted word's gap close physically. */
const spring = { type: "spring" as const, stiffness: 520, damping: 38, mass: 1 };

const Word = memo(function Word({ w }: { w: WordState }) {
  const struck = w.status === "struck";
  return (
    <motion.span
      initial={w.entering ? { opacity: 0, scale: 0.6, y: 6 } : false}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        color: struck ? "#9a9ca3" : "#3f434e", // struck words dim to grey; live text is a softened ink (~15% lighter than app ink)
      }}
      exit={{
        // pop, then vanish — siblings spring closed via popLayout.
        // Duration comes from TIMING so the engine's waits can't drift.
        opacity: [1, 1, 0],
        scale: [1, 1.12, 0.4],
        transition: {
          duration: TIMING.exitPopMs / 1000,
          times: [0, 0.35, 1],
          ease: "easeIn",
        },
      }}
      transition={{
        ...spring,
        color: { duration: 0.16 },
        opacity: { duration: 0.2 },
      }}
      className="relative inline-block whitespace-nowrap"
    >
      {w.text}
      {struck && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -left-[2%] -right-[2%] top-1/2 h-[3px] -translate-y-1/2 rounded-full"
          style={{ background: w.strikeColor, originX: 0 }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            delay: (w.strikeDelayMs ?? 0) / 1000,
            duration: TIMING.strikeDrawMs / 1000,
            ease: [0.65, 0, 0.35, 1],
          }}
        />
      )}
    </motion.span>
  );
});

/* The tail: the word currently being typed + the caret, as ONE plain span
   (no motion, no layout) so characters appear discretely and the caret
   moves the instant a letter lands.

   Baseline math: the zero-width space guarantees the flex item always has a
   real TEXT baseline (an empty inline-block's baseline is its bottom edge —
   the old ride-high bug). The caret itself is an inline-block pinned to the
   line box via vertical-align:text-bottom, so it never joins baseline
   alignment at all. whitespace-nowrap glues text + caret into one wrapping
   unit — the caret can never drop onto its own line mid-word.

   Caret is solid while "speaking" (editor idiom: no blink mid-type),
   blinking during holds — the eye's anchor through the whole take. */
function Tail({ text, solid }: { text: string; solid: boolean }) {
  return (
    <span className="whitespace-nowrap">
      {text}
      {"​"}
      <span
        aria-hidden="true"
        style={{ height: "1.15em", verticalAlign: "text-bottom" }}
        className={`ml-px inline-block w-[2px] rounded-[1px] bg-accent ${
          solid ? "" : "caret-blink"
        }`}
      />
    </span>
  );
}

/* One non-wrapping line, left-aligned. Typing grows rightward from a fixed
   left edge inside the centered .demo-fit box; the font-size scales with the
   box width (cqw, clamped) so the widest line always fits on ONE line at every
   viewport. Single line ⇒ words only ever slide sideways during a correction,
   never across a wrap boundary — so they can never paint over each other. */
const TEXT_CLASSES =
  "flex flex-nowrap items-baseline justify-start gap-x-[0.32em] whitespace-nowrap font-mono text-[clamp(14px,3.7cqw,32px)] font-bold leading-relaxed text-[#3f434e]";

export function HeroDemo() {
  const { words, activeWord, speaking, lineKey, reduced, energyTargetRef } =
    useHeroPerformance();

  if (reduced) {
    // Static fallback: the clean sentence, the pill at rest. Plain text (not
    // gap-spaced spans) so screen readers get real word boundaries.
    return (
      <div className="flex flex-col items-center">
        <div className="demo-fit text-left">
          <p className="whitespace-nowrap font-mono text-[clamp(14px,3.7cqw,32px)] font-bold leading-relaxed text-[#3f434e]">
            {REDUCED_FALLBACK_TEXT}
          </p>
        </div>
        <div className="mt-[clamp(1.5rem,4vh,3rem)]">
          <Pill />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <p className="sr-only">
        Speak with filler words and stumbles — Verby types the clean sentence.
      </p>
      <div aria-hidden="true" className="demo-fit text-left">
        <AnimatePresence mode="wait">
          <motion.div
            key={lineKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={TEXT_CLASSES}
          >
            <LayoutGroup>
              <AnimatePresence mode="sync">
                {words.map((w) => (
                  <Word key={w.id} w={w} />
                ))}
              </AnimatePresence>
              <Tail text={activeWord?.text ?? ""} solid={speaking} />
            </LayoutGroup>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* The pill sits beneath the demo — echoing where it really lives on a
          desktop: bottom-center of the screen, just above the Dock
          (app: src/main/notch-window.ts), under whatever you're writing. It
          now drops into the position the download button used to occupy. */}
      <div className="mt-[clamp(1.5rem,4vh,3rem)]">
        <Pill energyTargetRef={energyTargetRef} recording={speaking} />
      </div>
    </div>
  );
}
