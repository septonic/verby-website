"use client";

import { useEffect, useRef } from "react";
import styles from "./pill.module.css";

/* Waveform constants — verbatim from the app (renderer/notch.js). */
const BAR_COUNT = 17;
const BAR_MIN = 2.5; // resting dot height (px)
const BAR_MAX = 11; // peak bar height

/* Energy smoothing (site-only): fast attack, slower decay, so the wave
   snaps on when "speech" starts and trails off when it stops. */
const ATTACK = 0.12;
const DECAY = 0.045;

/**
 * The Verby notch pill, recreated from the app's renderer. Bars run the
 * app's own synthetic waveform formula, scaled by a 0..1 energy target the
 * hero performance engine writes into `energyTargetRef` — so the pill and
 * the typing text read as one performance.
 *
 * With no ref (or reduced motion) the bars sit at rest as round dots —
 * the app's stopped-wave state.
 */
export function Pill({
  energyTargetRef,
  recording = false,
  scale = 1.5,
}: {
  energyTargetRef?: React.RefObject<number>;
  /** STT mic-live state: widens the capsule 120→143px, revealing the app's
      grey ✓ ("finish dictation") on the right — mirror of the X. */
  recording?: boolean;
  scale?: number;
}) {
  const waveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wave = waveRef.current;
    if (!wave) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bars = Array.from(wave.children) as HTMLElement[];
    let raf = 0;
    let phase = 0;
    let energy = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const target = energyTargetRef?.current ?? 0;
      energy += (target - energy) * (target > energy ? ATTACK : DECAY);
      if (energy < 0.001 && target === 0) return; // at rest — skip writes
      phase += 0.22; // app: syntheticLevel += 0.22 per frame
      for (let i = 0; i < bars.length; i++) {
        // Center weighting + synthetic level — both verbatim from notch.js.
        const center = Math.abs(i - (BAR_COUNT - 1) / 2) / ((BAR_COUNT - 1) / 2);
        const synth =
          0.35 +
          0.65 *
            Math.abs(Math.sin(phase + i * 0.9)) *
            (0.6 + 0.4 * Math.sin(phase * 0.31 + i));
        const level = synth * (1 - center * 0.35) * energy;
        bars[i].style.height = `${BAR_MIN + level * (BAR_MAX - BAR_MIN)}px`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [energyTargetRef]);

  return (
    <div
      className={styles.stage}
      style={{ transform: `scale(${scale})` }}
      aria-hidden="true"
    >
      <div
        className={`${styles.pill} ${recording ? styles.pillRecording : ""}`}
      >
        <div className={styles.btnStop}>
          <svg width="8" height="8" viewBox="0 0 8 8">
            <path
              d="M1 1l6 6M7 1l-6 6"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div ref={waveRef} className={styles.wave}>
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <div key={i} className={styles.bar} />
          ))}
        </div>
        {/* ✓ — geometry verbatim from the app (renderer/notch.html). */}
        <div className={styles.btnTick}>
          <svg width="9" height="9" viewBox="0 0 12 12">
            <path
              d="M2.5 6.3 L5 8.8 L9.5 3.5"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
