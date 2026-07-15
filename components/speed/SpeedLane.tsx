"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./speed.module.css";
import { SEPARATOR, SPEED, WORDS } from "./useSpeedProof";

/* One copy of the loop = the words + the seam separator. */
const TOKENS = [...WORDS, SEPARATOR];
const PER_COPY = TOKENS.length;

/** Baked, static per-token baseline arch (fast lane only). Index-based sine,
    integer cycles → tiles seamlessly across the -50% loop and both copies. */
function archY(i: number, amp: number, cycles: number) {
  if (amp === 0) return 0;
  return amp * Math.sin((2 * Math.PI * cycles * i) / PER_COPY);
}

function Copy({ variant }: { variant: "slow" | "fast" }) {
  const amp = variant === "fast" ? SPEED.fastArchAmp : 0;
  const cycles = SPEED.fastArchCycles;
  return (
    <div className={styles.copy} aria-hidden="true">
      {TOKENS.map((tok, i) => (
        <span
          key={i}
          className={tok === SEPARATOR ? styles.sep : styles.token}
          style={{ transform: `translateY(${archY(i, amp, cycles).toFixed(2)}px)` }}
        >
          {tok}
        </span>
      ))}
    </div>
  );
}

/**
 * One speed lane. The sentence marquees endlessly LEFT-TO-RIGHT via a single
 * CSS `translateX(-50% → 0)` over two identical copies — seamless, compositor-
 * driven, crisp (only the track translates; glyphs never blur/squash). Paused
 * off screen (zero CPU). Under reduced motion the sentence is rendered once,
 * flat and readable.
 *
 * `variant` drives everything visual: light card + straight ink crawl (slow)
 * vs deep-navy card + arced white rip (fast).
 */
export function SpeedLane({
  variant,
  eyebrow,
  metric,
  durationSec,
  reduced,
}: {
  variant: "slow" | "fast";
  eyebrow: string;
  metric: string;
  durationSec: number;
  reduced: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const cardClass = `${styles.card} ${variant === "fast" ? styles.cardFast : styles.cardSlow}`;
  // Font family / size / colour live on the viewport so both the animated
  // track and the static fallback inherit them; `.track` is animation-only.
  const viewportClass = `${styles.viewport} ${variant === "fast" ? styles.viewportFast : styles.viewportSlow}`;

  return (
    <div ref={cardRef} className={cardClass}>
      <div className={styles.label}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <span className={styles.metric}>{metric}</span>
      </div>

      {reduced ? (
        <div className={viewportClass}>
          <p className={styles.staticText}>{WORDS.join(" ")}</p>
        </div>
      ) : (
        <div className={viewportClass}>
          <div
            className={styles.track}
            style={{
              animationDuration: `${durationSec}s`,
              animationPlayState: running ? "running" : "paused",
            }}
          >
            <Copy variant={variant} />
            <Copy variant={variant} />
          </div>
        </div>
      )}
    </div>
  );
}
