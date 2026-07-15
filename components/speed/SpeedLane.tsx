"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./speed.module.css";
import { SEPARATOR, SPEED, WORDS } from "./useSpeedProof";

/* Tokens in one copy of the loop: the words + the seam separator. */
const TOKENS = [...WORDS, SEPARATOR];
const PER_COPY = TOKENS.length;

/** Baked, static per-token baseline arch (index-based sine, integer cycles →
    tiles seamlessly across the -50% loop and both copies). */
function archY(i: number, amp: number, cycles: number) {
  return amp * Math.sin((2 * Math.PI * cycles * i) / PER_COPY);
}

function Copy({
  variant,
  amp,
  cycles,
}: {
  variant: "slow" | "fast";
  amp: number;
  cycles: number;
}) {
  return (
    <div className={styles.copy} aria-hidden="true">
      {TOKENS.map((tok, i) => {
        const isSep = tok === SEPARATOR;
        const color = isSep
          ? variant === "fast"
            ? SPEED.colors[i % SPEED.colors.length]
            : "#c3c7d1"
          : variant === "fast"
            ? SPEED.colors[i % SPEED.colors.length]
            : SPEED.slowColor;
        return (
          <span
            key={i}
            className={isSep ? styles.sep : styles.token}
            style={{ transform: `translateY(${archY(i, amp, cycles).toFixed(2)}px)`, color }}
          >
            {tok}
          </span>
        );
      })}
    </div>
  );
}

/**
 * One speed lane: a rounded card whose sentence marquees endlessly. Motion is
 * a single CSS `translateX(0 → -50%)` on the track over two identical copies —
 * seamless, compositor-driven, crisp (only the track translates; glyphs never
 * blur/squash). The animation is paused while off screen (zero CPU). Under
 * reduced motion the sentence is rendered once, flat and readable.
 */
export function SpeedLane({
  variant,
  label,
  durationSec,
  amp,
  cycles,
  reduced,
}: {
  variant: "slow" | "fast";
  label: string;
  durationSec: number;
  amp: number;
  cycles: number;
  reduced: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setRunning(e.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const cardClass = `${styles.card} ${variant === "fast" ? styles.cardFast : styles.cardSlow}`;

  return (
    <div ref={cardRef} className={cardClass}>
      <span className={styles.label}>{label}</span>
      {reduced ? (
        <div className={`${styles.viewport} ${styles.viewportStatic}`}>
          <p className={styles.staticText} style={{ color: SPEED.inkColor }}>
            {WORDS.join(" ")}
          </p>
        </div>
      ) : (
        <div className={styles.viewport}>
          <div
            className={`${styles.track} ${variant === "fast" ? styles.trackFast : styles.trackSlow}`}
            style={{
              animationDuration: `${durationSec}s`,
              animationPlayState: running ? "running" : "paused",
            }}
          >
            <Copy variant={variant} amp={amp} cycles={cycles} />
            <Copy variant={variant} amp={amp} cycles={cycles} />
          </div>
          {variant === "fast" && <div className={styles.rip} aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}
