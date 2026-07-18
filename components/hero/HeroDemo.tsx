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

/* A centered, wrapping block: rows stack and each row centers on its own,
   so once a row has wrapped it stays put — only the last (still-typing) row
   re-centers as characters land. Each word keeps `whitespace-nowrap` (it can
   never split mid-word), and corrections still just slide siblings within the
   flow, so the cross-out choreography reads the same. Font-size scales with
   the .demo-fit box width (cqw, clamped) so the block wraps to ~2 lines at
   every viewport. */
const TEXT_CLASSES =
  "flex flex-wrap items-baseline justify-center gap-x-[0.32em] gap-y-[0.1em] font-mono text-[clamp(15px,4.8cqw,24px)] font-bold leading-relaxed text-[#3f434e]";

export function HeroDemo() {
  const { words, activeWord, speaking, lineKey, reduced, energyTargetRef } =
    useHeroPerformance();

  if (reduced) {
    // Static fallback: the clean sentence, the pill at rest. Plain text (not
    // gap-spaced spans) so screen readers get real word boundaries.
    return (
      <div className="flex flex-1 flex-col items-center">
        <div className="flex-[0.5]" aria-hidden />
        <div className="demo-fit text-center">
          <p className="font-mono text-[clamp(15px,4.8cqw,24px)] font-bold leading-relaxed text-[#3f434e]">
            {REDUCED_FALLBACK_TEXT}
          </p>
        </div>
        <div className="flex-[0.42]" aria-hidden />
        <Pill />
        <div className="flex-[0.08]" aria-hidden />
      </div>
    );
  }

  /* The stage fills the lower hero: the typed demo sits ~50% of the way down
     (50% of the free space above it), then a 42% gap, the pill, and an 8%
     trailing spacer that lifts the pill just off the floor — still
     bottom-anchored. Ratios sum to 1 so the demo stays at 50% even as it grows
     taller while wrapping. */
  return (
    <div className="flex flex-1 flex-col items-center">
      <p className="sr-only">
        Speak with filler words and stumbles — Verby types the clean sentence.
      </p>
      <div className="flex-[0.5]" aria-hidden />
      <div aria-hidden="true" className="demo-fit text-center">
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

      {/* The gap below the demo, then the pill lifted just off the floor by a
          small trailing spacer — it still lives near the bottom (where the
          app's pill really is: bottom-center, above the Dock —
          src/main/notch-window.ts). The three flex ratios (0.5 / 0.42 / 0.08)
          sum to 1, so the demo stays exactly 50% down while the demo→pill gap
          widens. */}
      <div className="flex-[0.42]" aria-hidden />
      <Pill energyTargetRef={energyTargetRef} recording={speaking} />
      <div className="flex-[0.08]" aria-hidden />
    </div>
  );
}
