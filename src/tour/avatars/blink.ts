export const BLINK_CLOSE_MS = 120;

/** Random natural blink timing: every 2–6 s, with an occasional double blink. */
export function nextBlink(rand: () => number = Math.random): { delayMs: number; double: boolean } {
  const delayMs = 2000 + rand() * 4000;
  return { delayMs, double: rand() < 0.15 };
}
