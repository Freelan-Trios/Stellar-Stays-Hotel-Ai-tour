import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultConfig } from './defaultConfig';
import { migrate, parseImport } from './configIO';
import type { Playback, TourConfig } from './types';
import { toast } from '../lib/toast';

export const CONFIG_KEY = 'stellar-tour-config';

interface ConfigState {
  saved: TourConfig;
  draft: TourConfig;
  dirty: boolean;
  editDraft(fn: (d: TourConfig) => void): void;
  save(): void;
  discardDraft(): void;
  resetToDefaults(): void;
  resetPage(route: string): void;
  importText(text: string): { ok: boolean; error?: string };
  setPlayback(p: Partial<Playback>): void;
  moveStep(route: string, from: number, to: number): void;
}

const clone = <T,>(x: T): T => structuredClone(x);

export const useTourConfig = create<ConfigState>()(
  persist(
    (set, get) => ({
      saved: clone(defaultConfig),
      draft: clone(defaultConfig),
      dirty: false,
      editDraft: (fn) => {
        const d = clone(get().draft);
        fn(d);
        set({ draft: d, dirty: true });
      },
      save: () => set({ saved: clone(get().draft), dirty: false }),
      discardDraft: () => set({ draft: clone(get().saved), dirty: false }),
      resetToDefaults: () => set({ saved: clone(defaultConfig), draft: clone(defaultConfig), dirty: false }),
      resetPage: (route) => {
        const def = defaultConfig.pages[route];
        if (!def) return;
        get().editDraft((d) => { d.pages[route] = clone(def); });
      },
      importText: (text) => {
        const r = parseImport(text);
        if (!r.ok) return { ok: false, error: r.error };
        set({ draft: migrate(r.config, defaultConfig).config, dirty: true });
        return { ok: true };
      },
      setPlayback: (p) => {
        const { saved, draft } = get();
        set({ saved: { ...saved, playback: { ...saved.playback, ...p } }, draft: { ...draft, playback: { ...draft.playback, ...p } } });
      },
      moveStep: (route, from, to) => {
        get().editDraft((d) => {
          const steps = d.pages[route]?.steps;
          if (!steps || to < 0 || to >= steps.length || from < 0 || from >= steps.length) return;
          const [s] = steps.splice(from, 1);
          steps.splice(to, 0, s);
        });
      },
    }),
    {
      name: CONFIG_KEY,
      partialize: (s) => ({ saved: s.saved }),
      merge: (persisted, current) => {
        const stored = (persisted as { saved?: unknown } | undefined)?.saved;
        if (stored === undefined) return current;
        const { config, replaced } = migrate(stored, defaultConfig);
        if (replaced) {
          try { localStorage.setItem(`${CONFIG_KEY}-backup`, JSON.stringify(stored)); } catch { /* ignore */ }
          setTimeout(() => toast('Tour settings were reset to the new defaults (old copy kept as a backup)'), 0);
        }
        return { ...current, saved: config, draft: clone(config), dirty: false };
      },
    },
  ),
);
