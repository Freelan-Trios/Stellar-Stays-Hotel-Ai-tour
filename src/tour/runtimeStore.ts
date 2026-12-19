import { create } from 'zustand';
import type { PageTour, Step, TourConfig } from './types';
import { useTourConfig } from './configStore';
import { toast } from '../lib/toast';

export type TourSource = 'saved' | 'draft';

/** Enabled steps whose target is on screen, plus steps whose target the previous kept step opens (drawers). */
export function resolvePlayableSteps(page: PageTour | undefined, exists: (target: string) => boolean): Step[] {
  if (!page) return [];
  const out: Step[] = [];
  for (const s of page.steps) {
    if (!s.enabled) continue;
    const prev = out[out.length - 1];
    const openedByPrev = !!prev?.actions?.some((a) => a.do === 'openDrawer');
    if (exists(s.target) || openedByPrev) out.push(s);
  }
  return out;
}

export const targetSelector = (target: string) => `[data-tour="${CSS.escape(target)}"]`;

export interface TourSession {
  active: boolean; route: string | null; source: TourSource; steps: Step[]; index: number; paused: boolean;
  speakingWord: string | null; wordKey: number; runId: number;
}
interface RuntimeState extends TourSession {
  start(route: string, source?: TourSource): { started: boolean; reason?: 'disabled' | 'empty' };
  toggleForRoute(route: string): void;
  next(): void; prev(): void; pause(): void; resume(): void; stop(): void;
  restartStep(): void;
  setSpeakingWord(w: string | null): void;
  registerStopHook(fn: () => void): () => void;
}

const idle: TourSession = { active: false, route: null, source: 'saved', steps: [], index: 0, paused: false, speakingWord: null, wordKey: 0, runId: 0 };
const stopHooks = new Set<() => void>();

export function configFor(source: TourSource): TourConfig {
  const s = useTourConfig.getState();
  return source === 'draft' ? s.draft : s.saved;
}

export const useTourRuntime = create<RuntimeState>((set, get) => ({
  ...idle,
  start(route, source = 'saved') {
    if (get().active) get().stop();
    const page = configFor(source).pages[route];
    if (!page || !page.enabled) return { started: false, reason: 'disabled' };
    const steps = resolvePlayableSteps(page, (t) => !!document.querySelector(targetSelector(t)));
    if (!steps.length) return { started: false, reason: 'empty' };
    set({ ...idle, active: true, route, source, steps, runId: get().runId + 1 });
    return { started: true };
  },
  toggleForRoute(route) {
    if (get().active) { get().stop(); return; }
    const r = get().start(route);
    if (!r.started) toast('No tour for this page yet');
  },
  next() {
    const { index, steps, active } = get();
    if (!active) return;
    if (index + 1 >= steps.length) { get().stop(); return; }
    set({ index: index + 1, paused: false, speakingWord: null, runId: get().runId + 1 });
  },
  prev() {
    const { index, active } = get();
    if (!active) return;
    set({ index: Math.max(0, index - 1), paused: false, speakingWord: null, runId: get().runId + 1 });
  },
  pause() { if (get().active) set({ paused: true }); },
  resume() { if (get().active) set({ paused: false }); },
  restartStep() { if (get().active) set({ paused: false, speakingWord: null, runId: get().runId + 1 }); },
  stop() {
    if (!get().active) return;
    for (const h of [...stopHooks]) { try { h(); } catch (e) { console.warn('[tour] stop hook failed', e); } }
    set({ ...idle, runId: get().runId + 1 });
  },
  setSpeakingWord(w) { set({ speakingWord: w, wordKey: get().wordKey + 1 }); },
  registerStopHook(fn) { stopHooks.add(fn); return () => { stopHooks.delete(fn); }; },
}));
