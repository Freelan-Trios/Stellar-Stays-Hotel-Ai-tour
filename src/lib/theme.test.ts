import { createThemeStore, useTheme } from './theme';

it('toggles theme and applies data-theme to <html>', () => {
  useTheme.getState().toggle();
  const t = useTheme.getState().theme;
  expect(document.documentElement.dataset.theme).toBe(t);
  useTheme.getState().toggle();
  expect(useTheme.getState().theme).not.toBe(t);
  expect(document.documentElement.dataset.theme).toBe(useTheme.getState().theme);
});

it('defaults to dark', () => {
  localStorage.clear();
  expect(createThemeStore().getState().theme).toBe('dark');
});
