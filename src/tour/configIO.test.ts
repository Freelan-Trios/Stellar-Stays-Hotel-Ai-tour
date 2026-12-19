import { parseImport, validateConfig, exportConfig, migrate } from './configIO';
import { defaultConfig } from './defaultConfig';

it('rejects non-JSON', () => expect(parseImport('{nope').ok).toBe(false));
it('rejects wrong version', () => expect(parseImport(JSON.stringify({ ...defaultConfig, version: 2 })).ok).toBe(false));
it('rejects step without target', () => {
  const bad = structuredClone(defaultConfig);
  (bad.pages['/rooms'].steps[0] as unknown as Record<string, unknown>).target = undefined;
  expect(validateConfig(bad).ok).toBe(false);
});
it('rejects rate outside 0.75–1.5', () => {
  const bad = structuredClone(defaultConfig);
  bad.playback.rate = 3;
  expect(validateConfig(bad).ok).toBe(false);
});
it('rejects cue with both word and fraction or bad action', () => {
  const bad = structuredClone(defaultConfig);
  bad.pages['/rooms'].steps[0].actions = [{ at: { word: 'x', fraction: 0.2 } as never, do: 'click' }];
  expect(validateConfig(bad).ok).toBe(false);
  bad.pages['/rooms'].steps[0].actions = [{ at: { word: 'x' }, do: 'explode' as never }];
  expect(validateConfig(bad).ok).toBe(false);
});
it('round-trips export → import', () => {
  const r = parseImport(exportConfig(defaultConfig));
  expect(r.ok && r.config).toEqual(defaultConfig);
});
it('migrate replaces on version mismatch and merges missing pages', () => {
  expect(migrate({ version: 0 }, defaultConfig).replaced).toBe(true);
  const partial = structuredClone(defaultConfig);
  delete partial.pages['/bookings'];
  const m = migrate(partial, defaultConfig);
  expect(m.replaced).toBe(false);
  expect(m.config.pages['/bookings']).toBeDefined();
});
it('default config covers all five routes', () => {
  expect(Object.keys(defaultConfig.pages).sort()).toEqual(['/', '/bookings', '/dashboard', '/rooms', '/settings/tour-studio']);
});
