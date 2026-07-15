"use client";

import { memo } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Pill } from "./Pill";
import {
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
      layout
      initial={w.entering ? { opacity: 0, scale: 0.6, y: 6 } : false}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        color: struck ? "#9a9ca3" : "#1d222f", // struck words dim to grey; live text is app ink
      }}
      exit={{
        // pop, then vanish — siblings spring closed via popLayout
        opacity: [1, 1, 0],
        scale: [1, 1.12, 0.4],
        transition: { duration: 0.28, times: [0, 0.35, 1], ease: "easeIn" },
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

/* Solid while "speaking" (editor idiom: the caret doesn't blink mid-type),
   blinking during holds — it's the eye's anchor through the whole take. */
function Caret({ solid }: { solid: boolean }) {
  return (
    <motion.span
      layout
      transition={spring}
      aria-hidden="true"
      style={{ height: "1.15em" }}
      className={`inline-block w-[3px] rounded-[1px] bg-accent ${
        solid ? "" : "caret-blink"
      }`}
    />
  );
}

const TEXT_CLASSES =
  "flex max-w-xl flex-wrap content-start items-baseline justify-center gap-x-[0.32em] gap-y-1.5 text-xl font-medium leading-snug sm:text-2xl";

export function HeroDemo() {
  const { words, speaking, lineKey, reduced, energyTargetRef } =
    useHeroPerformance();

  if (reduced) {
    // Static fallback: the clean sentence, the pill at rest. Plain text
    // (not gap-spaced spans) so screen readers get real word boundaries.
    return (
      <div className="flex flex-col items-center">
        <p className="mx-auto min-h-[8.5rem] max-w-xl text-center text-xl font-medium leading-snug text-foreground sm:text-2xl">
          {words.map((w) => w.text).join(" ")}
        </p>
        <div className="mt-9">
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
      <div
        aria-hidden="true"
        className="flex min-h-[8.5rem] w-full items-start justify-center"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={lineKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`${TEXT_CLASSES} text-foreground`}
          >
            <LayoutGroup>
              <AnimatePresence mode="popLayout">
                {words.map((w) => (
                  <Word key={w.id} w={w} />
                ))}
              </AnimatePresence>
              <Caret solid={speaking} />
            </LayoutGroup>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-9">
        <Pill energyTargetRef={energyTargetRef} />
      </div>
    </div>
  );
}
