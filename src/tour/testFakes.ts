import type { SpeakOpts, SpeechEngine } from './speech';

/** Test double for the Web Speech API wrapper. */
export class FakeEngine implements SpeechEngine {
  supported = true;
  spoken: { text: string; opts: SpeakOpts }[] = [];
  paused = false;
  cancelled = 0;
  speak(text: string, opts: SpeakOpts) { this.spoken.push({ text, opts }); }
  pause() { this.paused = true; }
  resume() { this.paused = false; }
  cancel() { this.cancelled++; }
  private get o() { return this.spoken[this.spoken.length - 1].opts; }
  emitStart() { this.o.onStart(); }
  emitBoundary(i: number) { this.o.onBoundary(i); }
  emitEnd() { this.o.onEnd(); }
}
