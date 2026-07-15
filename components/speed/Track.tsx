"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import styles from "./speed.module.css";
import {
  buildSchedule,
  clamp01,
  easeOutBack,
  lerp,
  SPEED,
  transitionIndex,
  WORDS,
} from "./useSpeedProof";

const TAU = Math.PI * 2;

/**
 * The full-width speed track. All motion is `transform: translate3d` + colour
 * writes on refs inside one rAF loop — React never re-renders during the run,
 * words are never blurred/squashed (only translated), and everything is
 * `contain`ed so there is no layout thrash.
 *
 * Words render in normal flow on first paint (the clean receipt — also the
 * no-JS / pre-measure state); a layout effect measures each slot, switches the
 * words to absolute positioning, and the loop drives them: slow char-by-char
 * typing on a big lazy wave (left), then a colour-streaked rip to their slots
 * (right), landing flat into the receipt. Starts / replays on scroll-in.
 */
export function Track({ energyRef }: { energyRef: React.RefObject<number> }) {
  const lineRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const wrapEls = useRef<(HTMLSpanElement | null)[]>([]);
  const textEls = useRef<(HTMLSpanElement | null)[]>([]);

  const slotsRef = useRef<{ x: number; y: number }[]>([]);
  const trackWRef = useRef(1);
  const lineHRef = useRef(0);

  useLayoutEffect(() => {
    const line = lineRef.current;
    if (!line) return;

    const { bornAt, runMs } = buildSchedule();
    const tIdx = transitionIndex();
    const n = WORDS.length;

    let raf = 0;
    let startAt = 0;
    let inView = false;
    let measured = false;

    /** Reflow the words in normal flow, capture their slots, then pin them
        absolute so per-frame transforms never move a sibling. */
    function measure() {
      const el = lineRef.current;
      if (!el) return;
      el.style.height = "";
      for (let i = 0; i < n; i++) {
        const w = wrapEls.current[i];
        const t = textEls.current[i];
        if (!w) continue;
        w.style.position = "";
        w.style.left = "";
        w.style.top = "";
        w.style.transform = "";
        w.style.opacity = "";
        w.style.color = "";
        if (t) t.textContent = WORDS[i];
      }
      // read (one forced reflow)
      const lh = el.clientHeight;
      const trackW = el.clientWidth || 1;
      const slots = wrapEls.current.map((w) =>
        w ? { x: w.offsetLeft, y: w.offsetTop } : { x: 0, y: 0 },
      );
      // pin
      el.style.height = `${lh}px`;
      for (let i = 0; i < n; i++) {
        const w = wrapEls.current[i];
        if (!w) continue;
        w.style.position = "absolute";
        w.style.left = `${slots[i].x}px`;
        w.style.top = `${slots[i].y}px`;
        w.style.opacity = "0";
      }
      slotsRef.current = slots;
      trackWRef.current = trackW;
      lineHRef.current = lh;
      measured = true;
    }

    function wave(xn: number, g: number, phase: number) {
      const amp = SPEED.waveAmpPx * Math.exp(-SPEED.waveXDecay * xn) * g;
      return amp * Math.sin(SPEED.waveFreq * TAU * xn + phase);
    }

    function updatePath(g: number, phase: number) {
      const path = pathRef.current;
      if (!path) return;
      const w = trackWRef.current;
      const mid = lineHRef.current / 2;
      const SAMPLES = 40;
      let d = "";
      for (let k = 0; k <= SAMPLES; k++) {
        const x = (w * k) / SAMPLES;
        const y = mid + wave(x / w, g, phase);
        d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
      }
      path.setAttribute("d", d);
    }

    function frame(now: number) {
      raf = 0;
      if (!inView || !measured) return;
      const t = now - startAt;
      const p = clamp01(t / runMs);
      const g = Math.pow(clamp01(1 - p), SPEED.waveSettleExp);
      const phase = (t / 1000) * SPEED.wavePhaseDriftHz * TAU;

      energyRef.current =
        t <= runMs
          ? lerp(SPEED.energyTyping, SPEED.energyPeak, Math.pow(p, SPEED.energyExp))
          : 0;

      const slots = slotsRef.current;
      const trackW = trackWRef.current;
      const gateX = slots[Math.max(0, tIdx - 1)]?.x ?? 0;

      for (let i = 0; i < n; i++) {
        const wrap = wrapEls.current[i];
        const text = textEls.current[i];
        if (!wrap || !text) continue;

        if (t < bornAt[i]) {
          if (wrap.style.opacity !== "0") wrap.style.opacity = "0";
          continue;
        }
        const age = t - bornAt[i];
        const slot = slots[i];
        let dx = 0;
        let v = 0;
        let col: string = SPEED.inkColor;
        let str = WORDS[i];

        if (i < tIdx) {
          // slow: type char-by-char, ride the lazy wave, plain ink
          const dur = WORDS[i].length * SPEED.charMs;
          str =
            age < dur
              ? WORDS[i].slice(0, Math.floor(age / SPEED.charMs) + 1)
              : WORDS[i];
        } else {
          // fast: launch from the gate, fly to the slot, streak in trio colour
          const fp = clamp01(age / SPEED.flyMs);
          dx = (gateX - slot.x) * (1 - easeOutBack(fp));
          if (fp < 1) {
            col = SPEED.colors[i % SPEED.colors.length];
            v = (1 - fp) * (slot.x / trackW); // longer streaks further right
          }
        }

        const curX = slot.x + dx;
        const y = wave(curX / trackW, g, phase);
        wrap.style.opacity = "1";
        wrap.style.color = col;
        wrap.style.transform = `translate3d(${dx.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        wrap.style.setProperty("--v", v.toFixed(3));
        if (text.textContent !== str) text.textContent = str;
      }

      updatePath(g, phase);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      startAt = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    }

    measure();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          inView = true;
          start(); // (re)play from the top on each entry
        } else {
          inView = false;
        }
      },
      { threshold: 0.35 },
    );
    io.observe(line);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      let pending = 0;
      ro = new ResizeObserver(() => {
        if (pending) cancelAnimationFrame(pending);
        pending = requestAnimationFrame(() => {
          pending = 0;
          measure();
          if (inView) start();
        });
      });
      ro.observe(line);
    }

    return () => {
      io.disconnect();
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={lineRef} className={styles.line}>
      <svg
        className={styles.guide}
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path ref={pathRef} className={styles.guidePath} fill="none" />
      </svg>
      {WORDS.map((word, i) => (
        <Fragment key={i}>
          <span
            ref={(el) => {
              wrapEls.current[i] = el;
            }}
            className={styles.word}
          >
            <span className={styles.streaks} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <span
              ref={(el) => {
                textEls.current[i] = el;
              }}
              className={styles.wordText}
            >
              {word}
            </span>
          </span>
          {i < WORDS.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </div>
  );
}
