import { defaultConfig } from './defaultConfig';
import { validateConfig } from './configIO';
import { cueWarnings } from '../studio/scriptsUtil';

const TARGETS: Record<string, string[]> = {
  '/': ['hero', 'featured-suites', 'amenities', 'cta-book'],
  '/dashboard': ['kpi-occupancy', 'kpi-arrivals', 'orbit-tracker', 'revenue-chart', 'docking-schedule', 'activity-feed'],
  '/rooms': ['search', 'filter-chips', 'sort', 'room-grid', 'room-drawer'],
  '/bookings': ['bookings-table', 'new-booking-btn', 'booking-form', 'summary-panel'],
  '/settings/tour-studio': ['studio-modes', 'studio-stage', 'studio-guide-name', 'studio-playback', 'studio-test-tour'],
};
const steps = () => Object.values(defaultConfig.pages).flatMap((p) => p.steps);

it('default config validates', () => expect(validateConfig(defaultConfig).ok).toBe(true));
it('no script says "step" + number or reads out navigation', () => {
  for (const s of steps()) {
    expect(s.script).not.toMatch(/\bstep\s*\d/i);
    expect(s.script).not.toMatch(/click next/i);
  }
});
it('scripts are natural length (1–3 sentences)', () => {
  for (const s of steps()) {
    const n = s.script.split(/[.!?]+\s/).filter(Boolean).length;
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThanOrEqual(3);
  }
});
it('every word cue word exists in its script', () => {
  for (const s of steps()) expect([s.id, cueWarnings(s)]).toEqual([s.id, []]);
});
it('every route in the target table is present with its targets', () => {
  for (const [route, targets] of Object.entries(TARGETS)) expect(defaultConfig.pages[route].steps.map((s) => s.target)).toEqual(targets);
});
it('pages with demo actions include the required cues', () => {
  const acts = (r: string, t: string) => defaultConfig.pages[r].steps.find((s) => s.target === t)!.actions ?? [];
  expect(acts('/rooms', 'filter-chips')).toContainEqual(expect.objectContaining({ do: 'click', selector: '[data-chip="observatory"]' }));
  expect(acts('/rooms', 'room-grid').some((c) => c.do === 'openDrawer')).toBe(true);
  expect(acts('/rooms', 'room-drawer').some((c) => c.do === 'rotate3d')).toBe(true);
  expect(acts('/bookings', 'booking-form').filter((c) => c.do === 'type').length).toBeGreaterThanOrEqual(2);
  expect(acts('/dashboard', 'revenue-chart')).toContainEqual(expect.objectContaining({ do: 'hover', selector: '[data-bar="Aug"]' }));
});
