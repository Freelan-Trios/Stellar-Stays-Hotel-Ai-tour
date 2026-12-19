import { CHARS_PER_SEC, resolveCueChars } from '../tour/cueScheduler';
import type { Cue, Step } from '../tour/types';

/** Indexes of word cues whose trigger word no longer appears in the script (they would fire at the end). */
export function cueWarnings(step: Step): number[] {
  const cues = step.actions ?? [];
  const at = resolveCueChars(step.script, cues);
  return cues.flatMap((c, i) => ('word' in c.at && at[i] === Infinity ? [i] : []));
}

export function estimateSeconds(script: string, rate: number): number {
  return Math.round((script.length / (CHARS_PER_SEC * rate)) * 10) / 10;
}

export function describeCue(c: Cue): string {
  const when = 'word' in c.at ? `on "${c.at.word}"` : c.at.fraction >= 1 ? 'at end' : `at ${Math.round(c.at.fraction * 100)}%`;
  const what = c.selector ? ` ${c.selector}` : c.value !== undefined ? ` "${c.value}"` : '';
  const val = c.selector && c.value !== undefined ? ` "${c.value}"` : '';
  return `${when} → ${c.do}${what}${val}`;
}

export function downloadJson(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
