export type Viseme = 'closed' | 'mid' | 'open' | 'wide' | 'round';

/** Mouth openness per viseme: rx = width factor, ry = height factor (0–1). */
export const MOUTH: Record<Viseme, { rx: number; ry: number }> = {
  closed: { rx: 0.8, ry: 0.08 },
  mid: { rx: 0.85, ry: 0.45 },
  open: { rx: 0.9, ry: 1 },
  wide: { rx: 1.15, ry: 0.5 },
  round: { rx: 0.55, ry: 0.8 },
};

/** One viseme per vowel group of the word, always ending with a closed mouth. */
export function visemesForWord(word: string): Viseme[] {
  const groups = word.toLowerCase().match(/[aeiouy]+/g);
  if (!word) return ['closed'];
  if (!groups) return ['mid', 'closed'];
  const out: Viseme[] = groups.map((g) => {
    const c = g[0];
    if (c === 'a') return 'open';
    if (c === 'o' || c === 'u') return 'round';
    return 'wide';
  });
  return [...out, 'closed'];
}
