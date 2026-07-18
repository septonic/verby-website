"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ── Every rhythm constant in one place — tune the feel by eye here. ──────
   Brisk and confident, but the mistake must still READ before it's struck
   and removed — the linger below is the load-bearing readability beat. The
   perceived slowness of the earlier cut lived in the linger + end-holds
   (not the char cadence), so those take the deepest trims. */
export const TIMING = {
  // typing — brisk (~215 wpm feel), each letter still distinct. Durations were
  // trimmed 12.5% then eased back 5% (×0.875 ÷ 0.95 ≈ 0.921 of the original
  // cut), every ratio intact — a touch quicker than the old baseline.
  charMs: 41, // per-character typing cadence
  charJitterMs: 14, // ± human wobble per char
  wordGapMs: 79, // extra beat between words
  lookaheadTokens: 2, // tokens typed past a mistake before its fix fires
  // corrections
  holdBeforeStrikeMs: 158, // beat between fix firing and the line drawing
  strikeDrawMs: 262, // the cross-out drawing itself
  strikeStaggerMs: 79, // per-word offset when a group is struck
  strikeLingerMs: 542, // struck word sits READABLE before the pop
  exitPopMs: 211, // the pop-vanish itself — render reads this too
  exitSettleMs: 79, // buffer after the pop before a replacement mounts
  replaceEnterMs: 175, // let the replacement's spring-in read
  breathMs: 262, // micro-pause in typing while a fix lands
  // line rhythm
  initialDelayMs: 438,
  lineFadeInDelayMs: 193,
  lineEndHoldMs: 1400, // sit with the clean sentence
  betweenLinesMs: 395,
  lineEndCorrectionGapMs: 420, // spacing when several fixes fire at line end
  // pill waveform drive
  energy: { typing: 0.85, breath: 0.18 },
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
  status: "done" | "struck";
  strikeColor?: string;
  strikeDelayMs?: number;
  entering?: boolean; // replacement word — springs into the slot
};

/** The word currently being typed — kept OUT of `words` so per-character
    updates never touch a layout-animated element. */
export type ActiveWord = { id: string; text: string };

/* ── The spoken lines. Each is a full sentence that wraps to ~2 centered
   lines, and each shows a DIFFERENT way real speech comes out messy — filler
   words, a stutter/duplicate, a mis-heard word, a mid-sentence self-correction,
   casual speech tidied to writing — so the reel shows off the range of what
   Verby actually cleans up, not one trick repeated. General messages first;
   the coding angle sits mid-reel. Every clean result is fully-spelled prose
   (Verby's promise is polished text). ── */
const LINES: TokenSpec[][] = [
  // 1 · a message — a filler + a stuttered duplicate
  [
    { text: "Hey," },
    { text: "can" },
    { text: "you" },
    { text: "um", fix: "remove" },
    { text: "send" },
    { text: "me" },
    { text: "the" },
    { text: "the", fix: "remove" },
    { text: "notes" },
    { text: "from" },
    { text: "the" },
    { text: "meeting" },
    { text: "when" },
    { text: "you" },
    { text: "get" },
    { text: "a" },
    { text: "chance?" },
  ],
  // 2 · a note — a mis-transcription ("oatmeal" → "oat milk") + a filler
  [
    { text: "Note" },
    { text: "to" },
    { text: "self:" },
    { text: "pick" },
    { text: "up" },
    { text: "oatmeal", fix: { replaceWith: "oat milk" } },
    { text: "and" },
    { text: "uh", fix: "remove" },
    { text: "call" },
    { text: "mom" },
    { text: "before" },
    { text: "she" },
    { text: "heads" },
    { text: "out." },
  ],
  // 3 · a prompt to a coding agent — group removal with recase + replacement
  [
    { text: "okay", fix: "remove" },
    { text: "so", fix: "remove" },
    { text: "um", fix: "remove", recaseNext: "Can" },
    { text: "can" },
    { text: "you" },
    { text: "refactor" },
    { text: "this" },
    { text: "loop" },
    { text: "to" },
    { text: "use" },
    { text: "a sink await", fix: { replaceWith: "async/await" } },
    { text: "instead" },
    { text: "of" },
    { text: "the" },
    { text: "callbacks?" },
  ],
  // 4 · a plan — a false start ("So uh") + a spoken self-correction, where
  //     Verby keeps only the corrected day ("Tuesday, no, Wednesday")
  [
    { text: "So", fix: "remove" },
    { text: "uh", fix: "remove", recaseNext: "Let's" },
    { text: "let's" },
    { text: "meet" },
    { text: "on" },
    { text: "Tuesday,", fix: "remove" },
    { text: "no,", fix: "remove" },
    { text: "Wednesday" },
    { text: "at" },
    { text: "the" },
    { text: "coffee" },
    { text: "shop" },
    { text: "across" },
    { text: "from" },
    { text: "the" },
    { text: "office." },
  ],
  // 5 · casual speech tidied — a leading filler, a "gonna" → "going to", a
  //     mid-sentence filler
  [
    { text: "honestly", fix: "remove", recaseNext: "I" },
    { text: "I" },
    { text: "think" },
    { text: "the" },
    { text: "team" },
    { text: "is" },
    { text: "gonna", fix: { replaceWith: "going to" } },
    { text: "love" },
    { text: "the" },
    { text: "new" },
    { text: "feature" },
    { text: "we" },
    { text: "um", fix: "remove" },
    { text: "just" },
    { text: "shipped." },
  ],
  // 6 · a task — a stuttered duplicate + a filler
  [
    { text: "Remind" },
    { text: "me" },
    { text: "to" },
    { text: "review" },
    { text: "the" },
    { text: "the", fix: "remove" },
    { text: "pull" },
    { text: "request" },
    { text: "and" },
    { text: "uh", fix: "remove" },
    { text: "leave" },
    { text: "feedback" },
    { text: "before" },
    { text: "standup." },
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

/* Reduced-motion, the React way: a media-query subscription instead of a
   setState inside the engine effect (hydration-safe — server says false,
   the client snapshot corrects it before paint). */
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** Static fallback copy for prefers-reduced-motion. */
export const REDUCED_FALLBACK_TEXT = cleanWords(LINES[0], 0)
  .map((w) => w.text)
  .join(" ");

export function useHeroPerformance() {
  const [words, setWords] = useState<WordState[]>([]);
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [lineKey, setLineKey] = useState(0);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
  const energyTargetRef = useRef(0);

  useEffect(() => {
    if (reduced) return; // static fallback renders REDUCED_FALLBACK_TEXT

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

    /* Char-by-char into `activeWord` ONLY — committed words never re-render
       per keystroke, so nothing layout-animated moves while letters land. */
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
        setActiveWord({ id, text: chars.slice(0, ci + 1).join("") });
      }
      // One discrete commit: the finished word joins the layout flow.
      setActiveWord(null);
      setWords((ws) => [...ws, { id, text: tok.text, status: "done" as const }]);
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
      // LINGER: the struck words sit fully readable — the point of the beat.
      await sleep(drawTotal + T.strikeLingerMs);
      if (!alive) return;

      // Pop: the struck run exits; neighbors spring the gap closed.
      setWords((ws) => ws.filter((w) => !inRun(w.id)));
      if (ev.recase) {
        const targetId = `${li}-${ev.recase.idx}`;
        const to = ev.recase.to;
        setWords((ws) =>
          ws.map((w) =>
            w.id === targetId && w.status === "done" ? { ...w, text: to } : w,
          ),
        );
      }

      if (ev.kind !== "replace") return;

      // Wait out the pop (popLayout keeps the exiter absolutely-positioned
      // over the slot until it finishes) plus a settle beat — only THEN
      // mount the replacement, so struck word and fix can never overlap.
      await sleep(T.exitPopMs + T.exitSettleMs);
      if (!alive) return;

      setWords((ws) => {
        // Typing may have appended words meanwhile — splice at token order.
        const at = ws.findIndex((w) => tokenIdxOf(w.id) > ev.startIdx);
        const repl: WordState = {
          id: `${li}-${ev.startIdx}r`,
          text: ev.replaceWith!,
          status: "done",
          entering: true,
        };
        return at === -1
          ? [...ws, repl]
          : [...ws.slice(0, at), repl, ...ws.slice(at)];
      });
      await sleep(T.replaceEnterMs); // let the spring-in read
    }

    async function playLine(line: TokenSpec[], li: number) {
      playCount++;
      setLineKey(playCount);
      setWords([]);
      setActiveWord(null);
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
  }, [reduced]);

  return { words, activeWord, speaking, lineKey, reduced, energyTargetRef };
}
