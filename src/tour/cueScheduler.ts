import type { Cue } from './types';
import type { SpeechEngine } from './speech';

export const BOUNDARY_GRACE_MS = 600;
export const CHARS_PER_SEC = 14;
/** If speech never starts (blocked autoplay, broken voice), continue silently after this long. */
export const START_TIMEOUT_MS = 8000;
const TICK_MS = 50;

/** Case-insensitive whole-word search starting at `from`. Returns -1 when absent. */
export function resolveWordIndex(text: string, word: string, from: number): number {
  if (!word) return -1;
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${esc})(?![\\p{L}\\p{N}])`, 'giu');
  re.lastIndex = Math.max(0, from - 1);
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const idx = m.index + m[1].length;
    if (idx >= from) return idx;
    re.lastIndex = m.index + 1;
  }
  return -1;
}

/** Char index at which each cue fires; Infinity = at the end of narration. */
export function resolveCueChars(text: string, cues: Cue[]): number[] {
  let lastWord = -1;
  return cues.map((c) => {
    if ('word' in c.at) {
      const i = resolveWordIndex(text, c.at.word, lastWord + 1);
      if (i < 0) return Infinity;
      lastWord = i;
      return i;
    }
    return Math.round(c.at.fraction * text.length);
  });
}

export interface NarrationOpts {
  text: string; cues: Cue[]; rate: number; pitch?: number; voiceURI?: string; voiceOn: boolean; engine: SpeechEngine;
  onCue(cue: Cue, index: number): void; onWord(charIndex: number): void; onDone(): void;
  startTimeoutMs?: number;
}
export interface Narration { start(): void; pause(): void; resume(): void; cancel(): void }

export function createNarration(o: NarrationOpts): Narration {
  const chars = resolveCueChars(o.text, o.cues);
  const speaking = o.voiceOn && o.engine.supported;
  let next = 0;
  let progress = -1;
  let started = false;
  let finished = false;
  let cancelled = false;
  let paused = false;
  let sawBoundary = false;
  let estimating = false;
  let accMs = 0;
  let runFrom = 0;
  let tick: ReturnType<typeof setInterval> | undefined;
  let grace: ReturnType<typeof setTimeout> | undefined;
  let startTimer: ReturnType<typeof setTimeout> | undefined;

  const live = () => !cancelled && !finished;
  const elapsed = () => accMs + (paused ? 0 : Date.now() - runFrom);
  const totalMs = () => (o.text.length / (CHARS_PER_SEC * o.rate)) * 1000;

  function clearTimers() {
    if (tick) clearInterval(tick);
    if (grace) clearTimeout(grace);
    if (startTimer) clearTimeout(startTimer);
    tick = grace = startTimer = undefined;
  }

  function advance(to: number) {
    if (!live() || !started) return;
    if (to > progress) { progress = to; o.onWord(Math.min(to, o.text.length)); }
    while (next < chars.length && chars[next] <= progress) { const i = next++; o.onCue(o.cues[i], i); }
  }

  function finish() {
    if (!live() || !started) return;
    clearTimers();
    while (next < chars.length) { const i = next++; o.onCue(o.cues[i], i); }
    finished = true;
    o.onDone();
  }

  function startEstimate(silent: boolean) {
    if (estimating || !live()) return;
    estimating = true;
    tick = setInterval(() => {
      if (paused || !live()) return;
      const ms = elapsed();
      advance((ms / 1000) * CHARS_PER_SEC * o.rate);
      if (silent ? ms >= totalMs() : ms >= totalMs() * 1.5 + 2000) finish();
    }, TICK_MS);
  }

  function begin() {
    started = true;
    runFrom = Date.now();
    accMs = 0;
    advance(0);
  }

  return {
    start() {
      if (started || cancelled) return;
      if (!speaking) { begin(); startEstimate(true); return; }
      o.engine.speak(o.text, {
        rate: o.rate, pitch: o.pitch, voiceURI: o.voiceURI,
        onStart: () => {
          if (!live() || started) return;
          if (startTimer) clearTimeout(startTimer);
          begin();
          grace = setTimeout(() => { if (!sawBoundary) startEstimate(false); }, BOUNDARY_GRACE_MS);
        },
        onBoundary: (i) => { if (!live()) return; sawBoundary = true; advance(i); },
        onEnd: () => { if (live()) { if (!started) begin(); finish(); } },
      });
      startTimer = setTimeout(() => {
        if (started || !live()) return;
        o.engine.cancel();
        begin();
        startEstimate(true);
      }, o.startTimeoutMs ?? START_TIMEOUT_MS);
    },
    pause() {
      if (paused || !live()) return;
      if (started) accMs = elapsed();
      paused = true;
      if (speaking) o.engine.pause();
    },
    resume() {
      if (!paused || !live()) return;
      paused = false;
      runFrom = Date.now();
      if (speaking) o.engine.resume();
    },
    cancel() {
      if (cancelled) return;
      cancelled = true;
      clearTimers();
      if (speaking) o.engine.cancel();
    },
  };
}
