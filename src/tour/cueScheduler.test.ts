import { createNarration, resolveWordIndex, type NarrationOpts } from './cueScheduler';
import { FakeEngine } from './testFakes';
import type { Cue } from './types';

const text = "Looking for something specific? Let's narrow things down to the Observatory ring.";
const obs = text.indexOf('Observatory');
let eng: FakeEngine;
let onCue: ReturnType<typeof vi.fn<(cue: Cue, index: number) => void>>;
let onDone: ReturnType<typeof vi.fn<() => void>>;

function mk(o: Partial<NarrationOpts> & { cues: Cue[] }) {
  return createNarration({ text, rate: 1, voiceOn: true, engine: eng, onCue, onWord: () => {}, onDone, ...o });
}

beforeEach(() => {
  vi.useFakeTimers();
  eng = new FakeEngine();
  onCue = vi.fn<(cue: Cue, index: number) => void>();
  onDone = vi.fn<() => void>();
});
afterEach(() => vi.useRealTimers());

it('fires nothing before onStart', () => {
  const n = mk({ cues: [{ at: { fraction: 0 }, do: 'click' }] });
  n.start();
  vi.advanceTimersByTime(5000);
  expect(onCue).not.toHaveBeenCalled();
  eng.emitStart();
  vi.advanceTimersByTime(60);
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('word cue fires on matching boundary, not earlier', () => {
  const n = mk({ cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  eng.emitBoundary(10);
  expect(onCue).not.toHaveBeenCalled();
  eng.emitBoundary(obs);
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('repeated word cues match successive occurrences', () => {
  expect(resolveWordIndex('go go go', 'go', 1)).toBe(3);
  expect(resolveWordIndex('Going go', 'go', 0)).toBe(6);
  expect(resolveWordIndex('abc', 'zzz', 0)).toBe(-1);
});

it('missing word fires at end, before onDone', () => {
  const order: string[] = [];
  onCue.mockImplementation(() => { order.push('cue'); });
  onDone.mockImplementation(() => { order.push('done'); });
  const n = mk({ cues: [{ at: { word: 'Zebra' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  eng.emitBoundary(text.length - 3);
  expect(onCue).not.toHaveBeenCalled();
  eng.emitEnd();
  expect(order).toEqual(['cue', 'done']);
});

it('falls back to estimated timing when no boundaries arrive', () => {
  const n = mk({ cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  vi.advanceTimersByTime(599);
  expect(onCue).not.toHaveBeenCalled();
  vi.advanceTimersByTime(Math.ceil((obs / 14) * 1000) + 60 - 599);
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('fallback respects rate', () => {
  const n = mk({ rate: 1.5, cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  const at = Math.ceil((obs / (14 * 1.5)) * 1000);
  vi.advanceTimersByTime(at - 120);
  expect(onCue).not.toHaveBeenCalled();
  vi.advanceTimersByTime(180);
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('voice off: never calls speak, cues follow estimated timeline, onDone at end', () => {
  const n = mk({ voiceOn: false, cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  expect(eng.spoken).toHaveLength(0);
  vi.advanceTimersByTime(Math.ceil((obs / 14) * 1000) - 100);
  expect(onCue).not.toHaveBeenCalled();
  vi.advanceTimersByTime(200);
  expect(onCue).toHaveBeenCalledTimes(1);
  expect(onDone).not.toHaveBeenCalled();
  vi.advanceTimersByTime(Math.ceil((text.length / 14) * 1000));
  expect(onDone).toHaveBeenCalledTimes(1);
});

it('pause freezes estimated progress; resume continues', () => {
  const n = mk({ voiceOn: false, cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  vi.advanceTimersByTime(1000);
  n.pause();
  vi.advanceTimersByTime(20000);
  expect(onCue).not.toHaveBeenCalled();
  n.resume();
  vi.advanceTimersByTime(Math.ceil((obs / 14) * 1000) - 1000 + 100);
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('pause forwards to the engine when speaking', () => {
  const n = mk({ cues: [] });
  n.start();
  eng.emitStart();
  n.pause();
  expect(eng.paused).toBe(true);
  n.resume();
  expect(eng.paused).toBe(false);
});

it('cancel prevents further callbacks', () => {
  const n = mk({ cues: [{ at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  n.cancel();
  eng.emitBoundary(obs);
  eng.emitEnd();
  vi.advanceTimersByTime(20000);
  expect(onCue).not.toHaveBeenCalled();
  expect(onDone).not.toHaveBeenCalled();
  expect(eng.cancelled).toBeGreaterThan(0);
});

it('fraction cue fires at its share of the text', () => {
  const n = mk({ cues: [{ at: { fraction: 0.5 }, do: 'click' }] });
  n.start();
  eng.emitStart();
  eng.emitBoundary(Math.round(text.length * 0.5) - 5);
  expect(onCue).not.toHaveBeenCalled();
  eng.emitBoundary(Math.round(text.length * 0.5));
  expect(onCue).toHaveBeenCalledTimes(1);
});

it('cues fire in order exactly once', () => {
  const n = mk({ cues: [{ at: { word: 'narrow' }, do: 'hover' }, { at: { word: 'Observatory' }, do: 'click' }] });
  n.start();
  eng.emitStart();
  eng.emitBoundary(obs);
  eng.emitBoundary(obs + 2);
  eng.emitEnd();
  expect(onCue.mock.calls.map((c) => c[1])).toEqual([0, 1]);
});
