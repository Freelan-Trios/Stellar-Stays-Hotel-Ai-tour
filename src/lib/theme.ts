import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'dark' | 'light';
interface ThemeState { theme: Theme; toggle(): void; set(t: Theme): void }

function apply(t: Theme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = t;
}

export function createThemeStore() {
  return create<ThemeState>()(
    persist(
      (set, get) => ({
        theme: 'dark',
        toggle: () => { const t: Theme = get().theme === 'dark' ? 'light' : 'dark'; apply(t); set({ theme: t }); },
        set: (t) => { apply(t); set({ theme: t }); },
      }),
      { name: 'stellar-theme', onRehydrateStorage: () => (s) => s && apply(s.theme) },
    ),
  );
}

export const useTheme = createThemeStore();
apply(useTheme.getState().theme);
