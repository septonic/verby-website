"use client";

import { AnimatePresence, motion } from "motion/react";
import styles from "./keyboard.module.css";
import type { Phase } from "./useKeyboardCycle";

/* The floating callout above the keyboard. Fixed size; the whole bubble floats
   gently up and down. Keys and label sit on a faint inset panel (the reference
   look). The fn keys tell Verby's double-tap-to-start / single-tap-to-end
   trigger: the "arm" pair shares stable keys with "recording" so the two keys
   persist and turn blue IN PLACE, then "end" swaps to a single grey key. Under
   reduced motion the bubble is a still frame (two lit keys + "Recording"). */

const spring = { type: "spring" as const, stiffness: 520, damping: 38, mass: 1 };

const LABEL: Record<Phase, string> = {
  arm: "Press to talk",
  recording: "Recording",
  end: "Clean text, everywhere",
};

/* The fn keycap(s). arm + recording render the SAME two keys (keys "pair-0/1")
   so they don't remount across that transition — only the colour changes. */
function Chips({ phase }: { phase: Phase }) {
  const lit = phase === "recording";
  const chips =
    phase === "end"
      ? [{ key: "single", delay: 0 }]
      : [
          { key: "pair-0", delay: 0 },
          { key: "pair-1", delay: 0.16 },
        ];
  return (
    <div className={styles.chipRow}>
      <AnimatePresence mode="popLayout">
        {chips.map((c) => (
          <motion.span
            key={c.key}
            className={`${styles.chip} ${lit ? styles.chipLit : ""}`}
            initial={{ opacity: 0, y: 11, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.14, ease: "easeIn" } }}
            transition={{ ...spring, delay: c.delay }}
          >
            fn
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Label({ phase, running }: { phase: Phase; running: boolean }) {
  const lit = phase === "recording";
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={phase}
        className={`${styles.label} ${lit ? styles.labelAccent : ""}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -3, transition: { duration: 0.12, ease: "easeIn" } }}
        transition={spring}
      >
        {LABEL[phase]}
        {phase === "recording" && (
          <span className={styles.dots} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={styles.dot}
                style={{
                  animationDelay: `${i * 0.16}s`,
                  animationPlayState: running ? "running" : "paused",
                }}
              />
            ))}
          </span>
        )}
      </motion.span>
    </AnimatePresence>
  );
}

export function StatusBubble({
  phase,
  running,
  reduced,
}: {
  phase: Phase;
  running: boolean;
  reduced: boolean;
}) {
  const bubbleClass = reduced
    ? styles.bubble
    : `${styles.bubble} ${styles.bubbleFloat}`;

  return (
    <div
      className={bubbleClass}
      aria-hidden="true"
      style={reduced ? undefined : { animationPlayState: running ? "running" : "paused" }}
    >
      <div className={styles.panel}>
        {reduced ? (
          <>
            <div className={styles.chipRow}>
              <span className={`${styles.chip} ${styles.chipLit}`}>fn</span>
              <span className={`${styles.chip} ${styles.chipLit}`}>fn</span>
            </div>
            <span className={`${styles.label} ${styles.labelAccent}`}>Recording</span>
          </>
        ) : (
          <>
            <Chips phase={phase} />
            <Label phase={phase} running={running} />
          </>
        )}
      </div>
    </div>
  );
}
