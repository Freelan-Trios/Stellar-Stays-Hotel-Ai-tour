import { CONFIG_VERSION, CUE_ACTIONS, GESTURE_IDS, AVATAR_IDS, RATE_MAX, RATE_MIN, type TourConfig } from './types';

export type ValidateResult = { ok: true; config: TourConfig } | { ok: false; error: string };

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string';
const isBool = (x: unknown): x is boolean => typeof x === 'boolean';

function fail(error: string): ValidateResult { return { ok: false, error }; }

export function validateConfig(x: unknown): ValidateResult {
  if (!isObj(x)) return fail('Config must be an object');
  if (x.version !== CONFIG_VERSION) return fail(`Unsupported config version ${String(x.version)} (expected ${CONFIG_VERSION})`);
  const g = x.guide;
  if (!isObj(g) || !isStr(g.name) || !AVATAR_IDS.includes(g.avatarId as never) || !GESTURE_IDS.includes(g.gestureId as never))
    return fail('Invalid guide settings');
  if (g.voiceURI !== undefined && !isStr(g.voiceURI)) return fail('Invalid guide voice');
  const p = x.playback;
  if (!isObj(p) || !isBool(p.panelVisible) || !isBool(p.voiceOn) || !isBool(p.autoAdvance) || typeof p.rate !== 'number')
    return fail('Invalid playback settings');
  if (p.rate < RATE_MIN || p.rate > RATE_MAX) return fail(`Speed must be between ${RATE_MIN} and ${RATE_MAX}`);
  if (!isObj(x.pages)) return fail('Missing pages');
  for (const [route, page] of Object.entries(x.pages)) {
    if (!isObj(page) || !isBool(page.enabled) || !isBool(page.showPanel) || !Array.isArray(page.steps)) return fail(`Invalid page ${route}`);
    for (const [i, s] of page.steps.entries()) {
      const where = `${route} section ${i + 1}`;
      if (!isObj(s)) return fail(`Invalid ${where}`);
      for (const k of ['id', 'target', 'title', 'script'] as const) if (!isStr(s[k])) return fail(`${where}: "${k}" must be text`);
      if (!isBool(s.enabled)) return fail(`${where}: "enabled" must be true/false`);
      if (s.showPanel !== undefined && !isBool(s.showPanel)) return fail(`${where}: invalid showPanel`);
      for (const k of ['tip', 'voiceURI'] as const) if (s[k] !== undefined && !isStr(s[k])) return fail(`${where}: invalid ${k}`);
      if (s.gesture !== undefined && !GESTURE_IDS.includes(s.gesture as never)) return fail(`${where}: invalid gesture`);
      if (s.actions !== undefined) {
        if (!Array.isArray(s.actions)) return fail(`${where}: actions must be a list`);
        for (const c of s.actions) {
          if (!isObj(c) || !CUE_ACTIONS.includes(c.do as never) || !isObj(c.at)) return fail(`${where}: invalid action`);
          const hasWord = 'word' in c.at, hasFrac = 'fraction' in c.at;
          if (hasWord === hasFrac) return fail(`${where}: action needs exactly one of word/fraction`);
          if (hasWord && !isStr(c.at.word)) return fail(`${where}: action word must be text`);
          if (hasFrac && (typeof c.at.fraction !== 'number' || c.at.fraction < 0 || c.at.fraction > 1)) return fail(`${where}: fraction must be 0–1`);
          if (c.selector !== undefined && !isStr(c.selector)) return fail(`${where}: invalid selector`);
          if (c.value !== undefined && !isStr(c.value)) return fail(`${where}: invalid value`);
        }
      }
    }
  }
  return { ok: true, config: x as unknown as TourConfig };
}

export function exportConfig(c: TourConfig): string {
  return JSON.stringify(c, null, 2);
}

export function parseImport(text: string): ValidateResult {
  let data: unknown;
  try { data = JSON.parse(text); } catch { return fail('File is not valid JSON'); }
  return validateConfig(data);
}

export function migrate(stored: unknown, defaults: TourConfig): { config: TourConfig; replaced: boolean } {
  const v = validateConfig(stored);
  if (!v.ok) return { config: structuredClone(defaults), replaced: true };
  const config = structuredClone(v.config);
  for (const [route, page] of Object.entries(defaults.pages)) if (!config.pages[route]) config.pages[route] = structuredClone(page);
  return { config, replaced: false };
}
