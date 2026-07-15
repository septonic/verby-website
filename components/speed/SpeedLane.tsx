"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./speed.module.css";
import { WORDS } from "./useSpeedProof";

/* One copy of the loop = the words, on a straight line. A trailing gap (CSS)
   separates each repeat — no dots. */
function Copy() {
  return (
    <div className={styles.copy} aria-hidden="true">
      {WORDS.map((tok, i) => (
        <span key={i} className={styles.token}>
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
            <Copy />
            <Copy />
          </div>
        </div>
      )}
    </div>
  );
}
