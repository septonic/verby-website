"use client";

import { useEffect, useRef, useState } from "react";

/* ── Every rhythm constant in one place — tune the feel by eye here. ──────
   NOTE: these are inferred, not measured from Wispr Flow; the char cadence,
   correction hold, and spring feel are the #1 things to adjust after
   watching the loop. */
export const TIMING = {
  charMs: 32, // per-character typing cadence
  charJitterMs: 8, // ± human wobble per char
  wordGapMs: 70, // extra beat between words
  lookaheadTokens: 2, // tokens typed past a mistake before its fix fires
  holdBeforeStrikeMs: 140, // beat between fix firing and the line drawing
  strikeDrawMs: 180, // the cross-out drawing itself
  strikeStaggerMs: 70, // per-word offset when a group is struck
  strikeLingerMs: 240, // struck word lingers before the pop
  breathMs: 250, // micro-pause in typing while a fix lands
  initialDelayMs: 600,
  lineFadeInDelayMs: 250,
  lineEndHoldMs: 1700, // sit with the clean sentence
  betweenLinesMs: 550,
  lineEndCorrectionGapMs: 420, // spacing when several fixes fire at line end
  energy: { typing: 0.85, breath: 0.15 }, // pill waveform drive
} as const;

/* Cross-out palette — coral / violet / amber, deepened to hold contrast on
   the light page (originals were tuned on dark). Eye-tune candidates. */
export const STRIKE_COLORS = ["#e5573f", "#7c5cf0", "#c9940a"];

export type TokenSpec = {
  /** Surface form as "transcribed" (typed char by char). */
  text: string;
  /** How the cleanup pass treats it. Absent = kept. */
  fix?: "remove" | { replaceWith: string };
  /** When this token's fix fires, the next surviving token becomes this
      text (e.g. "can" → "Can" once a leading filler group is removed). */
  recaseNext?: string;
};

export type WordState = {
  id: string;
  text: string;
  status: "typing" | "done" | "struck";
  strikeColor?: string;
  strikeDelayMs?: number;
  entering?: boolean; // replacement word — springs into the slot
};

/* ── The three spoken lines. General first; the coding angle plays last. ── */
const LINES: TokenSpec[][] = [
  // 1 · a message — removals only
  [
    { text: "Hey," },
    { text: "I" },
    { text: "I", fix: "remove" },
    { text: "wanted" },
    { text: "to" },
    { text: "say" },
    { text: "um", fix: "remove" },
    { text: "thanks" },
    { text: "so" },
    { text: "much" },
    { text: "for" },
    { text: "like", fix: "remove" },
    { text: "covering" },
    { text: "my" },
    { text: "shift" },
    { text: "yesterday." },
  ],
  // 2 · a note — removals + a mis-transcription ("oatmeal" → "oat milk")
  [
    { text: "Note" },
    { text: "to" },
    { text: "self:" },
    { text: "uh", fix: "remove" },
    { text: "buy" },
    { text: "oatmeal", fix: { replaceWith: "oat milk" } },
    { text: "and" },
    { text: "um", fix: "remove" },
    { text: "call" },
    { text: "the" },
    { text: "the", fix: "remove" },
    { text: "dentist" },
    { text: "on" },
    { text: "Monday." },
  ],
  // 3 · a prompt to a coding agent — group removal with recase + replacement
  [
    { text: "okay", fix: "remove" },
    { text: "so", fix: "remove" },
    { text: "um", fix: "remove", recaseNext: "Can" },
    { text: "can" },
    { text: "you" },
    { text: "refactor" },
    { text: "the" },
    { text: "the", fix: "remove" },
    { text: "auth" },
    { text: "handler" },
    { text: "to" },
    { text: "uh", fix: "remove" },
    { text: "use" },
    { text: "a sink await", fix: { replaceWith: "async/await" } },
    { text: "instead" },
    { text: "of" },
    { text: "callbacks?" },
  ],
];

type CorrectionEvent = {
  startIdx: number;
  endIdx: number;
  kind: "remove" | "replace";
  replaceWith?: string;
  recase?: { idx: number; to: string };
};

/** Contiguous removals collapse into one event (one line draws across the
    whole run); replacements are always their own event. */
function buildEvents(line: TokenSpec[]): CorrectionEvent[] {
  const events: CorrectionEvent[] = [];
  let i = 0;
  while (i < line.length) {
    const tok = line[i];
    if (tok.fix === "remove") {
      let j = i;
      let recaseTo: string | undefined;
      while (j < line.length && line[j].fix === "remove") {
        recaseTo = line[j].recaseNext ?? recaseTo;
        j++;
      }
      events.push({
        startIdx: i,
        endIdx: j - 1,
        kind: "remove",
        ...(recaseTo ? { recase: { idx: j, to: recaseTo } } : {}),
      });
      i = j;
    } else if (tok.fix) {
      events.push({
        startIdx: i,
        endIdx: i,
        kind: "replace",
        replaceWith: tok.fix.replaceWith,
      });
      i++;
    } else {
      i++;
    }
  }
  return events;
}

/** Final clean form of a line — the reduced-motion fallback. */
function cleanWords(line: TokenSpec[], lineIdx: number): WordState[] {
  const out: WordState[] = [];
  let recase: string | null = null;
  line.forEach((tok, ti) => {
    if (tok.fix === "remove") {
      recase = tok.recaseNext ?? recase;
      return;
    }
    const text = typeof tok.fix === "object" ? tok.fix.replaceWith : tok.text;
    out.push({
      id: `${lineIdx}-${ti}`,
      text: recase ?? text,
      status: "done",
    });
    recase = null;
  });
  return out;
}

const tokenIdxOf = (id: string) => parseInt(id.split("-")[1], 10);

export function useHeroPerformance() {
  const [words, setWords] = useState<WordState[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [lineKey, setLineKey] = useState(0);
  const [reduced, setReduced] = useState(false);
  const energyTargetRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setWords(cleanWords(LINES[0], 0));
      return;
    }

    let alive = true;
    const timeouts = new Set<number>();
    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const t = window.setTimeout(() => {
          timeouts.delete(t);
          resolve();
        }, Math.max(0, ms));
        timeouts.add(t);
      });

    const T = TIMING;
    let breathUntil = 0; // typing pauses until this timestamp
    let speakingNow = false; // engine-local mirror of `speaking`
    let colorIdx = 0;
    let playCount = 0;

    const jitter = () => (Math.random() * 2 - 1) * T.charJitterMs;

    async function typeToken(tok: TokenSpec, ti: number, li: number) {
      const id = `${li}-${ti}`;
      const chars = [...tok.text];
      for (let ci = 0; ci < chars.length; ci++) {
        // A correction may have called for a breath — let it land.
        while (alive && Date.now() < breathUntil) {
          await sleep(breathUntil - Date.now());
        }
        if (!alive) return;
        if (ci > 0) await sleep(T.charMs + jitter());
        if (!alive) return;
        energyTargetRef.current = T.energy.typing;
        const text = chars.slice(0, ci + 1).join("");
        setWords((ws) =>
          ci === 0
            ? [...ws, { id, text, status: "typing" }]
            : ws.map((w) => (w.id === id ? { ...w, text } : w)),
        );
      }
      setWords((ws) =>
        ws.map((w) => (w.id === id ? { ...w, status: "done" } : w)),
      );
      await sleep(T.wordGapMs + jitter());
    }

    async function runCorrection(ev: CorrectionEvent, li: number) {
      const color = STRIKE_COLORS[colorIdx++ % STRIKE_COLORS.length];
      if (speakingNow) {
        // The speaker takes a breath; the pill dips; the eye goes to the fix.
        breathUntil = Date.now() + T.breathMs;
        energyTargetRef.current = T.energy.breath;
      }
      await sleep(T.holdBeforeStrikeMs);
      if (!alive) return;

      const inRun = (id: string) => {
        const ti = tokenIdxOf(id);
        return ti >= ev.startIdx && ti <= ev.endIdx;
      };

      // Draw the cross-out — one continuous stroke across a grouped run.
      setWords((ws) =>
        ws.map((w) =>
          inRun(w.id)
            ? {
                ...w,
                status: "struck" as const,
                strikeColor: color,
                strikeDelayMs: (tokenIdxOf(w.id) - ev.startIdx) * T.strikeStaggerMs,
              }
            : w,
        ),
      );
      const drawTotal =
        T.strikeDrawMs + T.strikeStaggerMs * (ev.endIdx - ev.startIdx);
      await sleep(drawTotal + T.strikeLingerMs);
      if (!alive) return;

      // Pop: removal collapses the gap; replacement springs the fix in.
      if (ev.kind === "remove") {
        setWords((ws) => ws.filter((w) => !inRun(w.id)));
      } else {
        setWords((ws) =>
          ws.flatMap((w) => {
            if (!inRun(w.id)) return [w];
            if (tokenIdxOf(w.id) === ev.startIdx) {
              return [
                {
                  id: `${w.id}r`,
                  text: ev.replaceWith!,
                  status: "done" as const,
                  entering: true,
                },
              ];
            }
            return [];
          }),
        );
      }
      if (ev.recase) {
        const targetId = `${li}-${ev.recase.idx}`;
        const to = ev.recase.to;
        setWords((ws) =>
          ws.map((w) =>
            w.id === targetId && w.status === "done" ? { ...w, text: to } : w,
          ),
        );
      }
    }

    async function playLine(line: TokenSpec[], li: number) {
      playCount++;
      setLineKey(playCount);
      setWords([]);
      await sleep(T.lineFadeInDelayMs);
      if (!alive) return;

      speakingNow = true;
      setSpeaking(true);
      energyTargetRef.current = T.energy.typing;

      const pending = buildEvents(line);
      const running: Promise<void>[] = [];

      for (let ti = 0; ti < line.length && alive; ti++) {
        await typeToken(line[ti], ti, li);
        // Fire every fix that now has enough typed text past it.
        while (
          pending.length &&
          pending[0].endIdx + T.lookaheadTokens <= ti
        ) {
          running.push(runCorrection(pending.shift()!, li));
        }
      }
      if (!alive) return;

      // Voice stops; the caret starts blinking; the pill settles to dots.
      speakingNow = false;
      setSpeaking(false);
      energyTargetRef.current = 0;

      // Any fixes still owed land now, spaced so each reads.
      while (pending.length && alive) {
        running.push(runCorrection(pending.shift()!, li));
        if (pending.length) await sleep(T.lineEndCorrectionGapMs);
      }
      await Promise.all(running);
      if (!alive) return;

      await sleep(T.lineEndHoldMs); // sit with the clean sentence
      await sleep(T.betweenLinesMs);
    }

    (async () => {
      await sleep(T.initialDelayMs);
      let li = 0;
      while (alive) {
        await playLine(LINES[li], li);
        li = (li + 1) % LINES.length;
      }
    })();

    return () => {
      alive = false;
      timeouts.forEach((t) => clearTimeout(t));
    };
  }, []);

  return { words, speaking, lineKey, reduced, energyTargetRef };
}
