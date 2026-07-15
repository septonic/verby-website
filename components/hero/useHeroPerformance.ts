"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ── Every rhythm constant in one place — tune the feel by eye here. ──────
   Deliberately slow: the viewer must have time to READ each mistake before
   it's struck and removed — that beat is the whole point. */
export const TIMING = {
  // typing — human-watchable
  charMs: 65, // per-character typing cadence (~15 cps)
  charJitterMs: 22, // ± human wobble per char
  wordGapMs: 140, // extra beat between words
  lookaheadTokens: 2, // tokens typed past a mistake before its fix fires
  // corrections
  holdBeforeStrikeMs: 260, // beat between fix firing and the line drawing
  strikeDrawMs: 450, // the cross-out drawing itself
  strikeStaggerMs: 120, // per-word offset when a group is struck
  strikeLingerMs: 1000, // struck word sits READABLE before the pop
  exitPopMs: 280, // the pop-vanish itself — render reads this too
  exitSettleMs: 120, // buffer after the pop before a replacement mounts
  replaceEnterMs: 260, // let the replacement's spring-in read
  breathMs: 420, // micro-pause in typing while a fix lands
  // line rhythm
  initialDelayMs: 800,
  lineFadeInDelayMs: 300,
  lineEndHoldMs: 2600, // sit with the clean sentence
  betweenLinesMs: 700,
  lineEndCorrectionGapMs: 700, // spacing when several fixes fire at line end
  // bullet beat
  bulletHoldBeforeMs: 700, // sit with the clean ramble before formatting
  dropFadeMs: 300, // connectives fade (no strike) as formatting begins
  bulletStaggerMs: 420, // one item flies to its row at a time
  bulletDotDelayMs: 120, // dot springs in just after its row lands
  bulletEndHoldMs: 3200, // sit with the finished list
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
  /** Bullet-item membership (0-based) — this word flies to that row when
      the line formats into a list. Absent = stays in the sentence. */
  item?: number;
  /** Surface form once moved into its bullet ("milk," → "milk"). */
  bulletText?: string;
  /** Connective dropped silently (fade, no strike) when formatting begins. */
  dropOnFormat?: true;
};

export type WordState = {
  id: string;
  text: string;
  status: "done" | "struck";
  strikeColor?: string;
  strikeDelayMs?: number;
  entering?: boolean; // replacement word — springs into the slot
  item?: number;
  bulletText?: string;
  dropOnFormat?: true;
  exitStyle?: "pop" | "fade"; // fade = gentle drop, no strike theatrics
};

export type LineSpec = {
  tokens: TokenSpec[];
  /** After the line is typed and cleaned, Verby reformats it. */
  format?: { kind: "bullets" };
};

/** The word currently being typed — kept OUT of `words` so per-character
    updates never touch a layout-animated element. */
export type ActiveWord = { id: string; text: string };

/* ── The four spoken lines. General first; the coding angle plays last;
      the list beat shows formatting intelligence, not just cleanup. ── */
const LINES: LineSpec[] = [
  // 1 · a message — removals only
  {
    tokens: [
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
  },
  // 2 · a note — removals + a mis-transcription ("oatmeal" → "oat milk")
  {
    tokens: [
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
  },
  // 3 · a prompt to a coding agent — group removal with recase + replacement
  {
    tokens: [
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
  },
  // 4 · a rambled list — Verby reformats it into clean bullets
  {
    format: { kind: "bullets" },
    tokens: [
      { text: "Grocery" },
      { text: "run:" },
      { text: "um", fix: "remove" },
      { text: "oat", item: 0, bulletText: "Oat" },
      { text: "milk,", item: 0, bulletText: "milk" },
      { text: "uh", fix: "remove" },
      { text: "eggs,", item: 1, bulletText: "Eggs" },
      { text: "some", fix: "remove" },
      { text: "coffee,", item: 2, bulletText: "Coffee" },
      { text: "and", dropOnFormat: true },
      { text: "bananas.", item: 3, bulletText: "Bananas" },
    ],
  },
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
export const REDUCED_FALLBACK_TEXT = cleanWords(LINES[0].tokens, 0)
  .map((w) => w.text)
  .join(" ");

export function useHeroPerformance() {
  const [words, setWords] = useState<WordState[]>([]);
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null);
  const [bulletsBuilt, setBulletsBuilt] = useState(0);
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
      setWords((ws) => [
        ...ws,
        {
          id,
          text: tok.text,
          status: "done" as const,
          item: tok.item,
          bulletText: tok.bulletText,
          dropOnFormat: tok.dropOnFormat,
        },
      ]);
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

    async function playLine(spec: LineSpec, li: number) {
      const line = spec.tokens;
      playCount++;
      setLineKey(playCount);
      setWords([]);
      setActiveWord(null);
      setBulletsBuilt(0);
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

      if (spec.format?.kind === "bullets") {
        // ── The formatting beat: the clean ramble reorganizes itself. ──
        await sleep(T.bulletHoldBeforeMs); // sit with the ramble first
        if (!alive) return;
        // Connectives drop gently — a fade, not strike theatrics.
        setWords((ws) =>
          ws.map((w) =>
            w.dropOnFormat ? { ...w, exitStyle: "fade" as const } : w,
          ),
        );
        await sleep(30); // let the exit style land in the tree
        setWords((ws) => ws.filter((w) => !w.dropOnFormat));
        await sleep(T.dropFadeMs);
        // Items fly to their rows one at a time; dots spring in per row.
        const itemCount =
          1 + Math.max(...spec.tokens.map((t) => t.item ?? -1));
        for (let i = 0; i < itemCount && alive; i++) {
          setWords((ws) =>
            ws.map((w) =>
              w.item === i && w.bulletText ? { ...w, text: w.bulletText } : w,
            ),
          );
          setBulletsBuilt(i + 1);
          await sleep(T.bulletStaggerMs);
        }
        await sleep(T.bulletEndHoldMs); // sit with the finished list
      } else {
        await sleep(T.lineEndHoldMs); // sit with the clean sentence
      }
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

  return {
    words,
    activeWord,
    bulletsBuilt,
    speaking,
    lineKey,
    reduced,
    energyTargetRef,
  };
}
