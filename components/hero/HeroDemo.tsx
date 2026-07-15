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

/* Exit flavors: struck words POP (the preserved treatment); dropped
   connectives FADE; bullet-item words hide instantly — their layoutId twin
   mounts in a bullet row the same render, and motion flies it over from
   this word's last position (any visible exit here would fight the flight;
   fallback if the flight ever glitches: give items the fade exit too). */
function exitFor(w: WordState) {
  if (w.exitStyle === "fade") {
    return {
      opacity: 0,
      transition: { duration: TIMING.dropFadeMs / 1000 },
    };
  }
  if (w.item !== undefined) {
    return { opacity: 0, transition: { duration: 0 } };
  }
  return {
    // pop, then vanish — siblings spring closed via popLayout.
    // Duration comes from TIMING so the engine's waits can't drift.
    opacity: [1, 1, 0],
    scale: [1, 1.12, 0.4],
    transition: {
      duration: TIMING.exitPopMs / 1000,
      times: [0, 0.35, 1] as number[],
      ease: "easeIn" as const,
    },
  };
}

const Word = memo(function Word({ w }: { w: WordState }) {
  const struck = w.status === "struck";
  return (
    <motion.span
      layout
      layoutId={w.id}
      initial={w.entering ? { opacity: 0, scale: 0.6, y: 6 } : false}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        color: struck ? "#9a9ca3" : "#1d222f", // struck words dim to grey; live text is app ink
      }}
      exit={exitFor(w)}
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

/* The sentence row — type scale lives on the line wrapper so the bullet
   rows inherit it too. */
const TEXT_CLASSES =
  "flex flex-wrap content-start items-baseline justify-start gap-x-[0.32em] gap-y-1.5";

/* The composer card: a minimal, native-feeling text input the demo "types
   into" — visual frame only, nothing functional. The send button strip is
   reserved by pb-14 so no line ever collides with it. */
function Composer({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-xl rounded-2xl border border-black/10 bg-white px-5 pt-4 pb-14 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_rgba(22,52,92,0.08)]">
      {children}
      {/* Send button — decorative. */}
      <div
        aria-hidden="true"
        className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-accent"
      >
        <svg
          viewBox="0 0 16 16"
          className="h-4 w-4 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
        </svg>
      </div>
    </div>
  );
}

export function HeroDemo() {
  const {
    words,
    activeWord,
    bulletsBuilt,
    speaking,
    lineKey,
    reduced,
    energyTargetRef,
  } = useHeroPerformance();

  // Bullet beat: words whose item has been "built" leave the sentence and
  // render in their own row — same layoutId, so motion flies them over.
  const sentenceWords = words.filter(
    (w) => w.item === undefined || w.item >= bulletsBuilt,
  );
  const rows = Array.from({ length: bulletsBuilt }, (_, i) =>
    words.filter((w) => w.item === i),
  );

  if (reduced) {
    // Static fallback: the clean sentence in the composer, the pill at rest.
    // Plain text (not gap-spaced spans) so screen readers get real word
    // boundaries.
    return (
      <div className="flex flex-col items-center">
        <Composer>
          <p className="min-h-[11rem] text-lg font-normal leading-relaxed text-foreground sm:text-xl">
            {REDUCED_FALLBACK_TEXT}
          </p>
        </Composer>
        <div className="mt-8">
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
      <Composer>
        <div aria-hidden="true" className="min-h-[11rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={lineKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="text-lg font-normal leading-relaxed text-foreground sm:text-xl"
            >
              <LayoutGroup>
                <div className={TEXT_CLASSES}>
                  <AnimatePresence mode="popLayout">
                    {sentenceWords.map((w) => (
                      <Word key={w.id} w={w} />
                    ))}
                  </AnimatePresence>
                  {bulletsBuilt === 0 && (
                    <Tail text={activeWord?.text ?? ""} solid={speaking} />
                  )}
                </div>
                {rows.map((row, i) => (
                  <motion.div
                    layout
                    key={`item-${i}`}
                    className="mt-1.5 flex items-baseline gap-x-[0.32em] pl-1"
                  >
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 520,
                        damping: 30,
                        delay: TIMING.bulletDotDelayMs / 1000,
                      }}
                      className="mr-1.5 h-[5px] w-[5px] self-center rounded-full bg-foreground/50"
                    />
                    {row.map((w) => (
                      <Word key={w.id} w={w} />
                    ))}
                  </motion.div>
                ))}
              </LayoutGroup>
            </motion.div>
          </AnimatePresence>
        </div>
      </Composer>
      {/* The pill sits beneath the composer — echoing where it really lives
          on a desktop: bottom-center of the screen, just above the Dock
          (app: src/main/notch-window.ts), under whatever you're writing. */}
      <div className="mt-8">
        <Pill energyTargetRef={energyTargetRef} recording={speaking} />
      </div>
    </div>
  );
}
