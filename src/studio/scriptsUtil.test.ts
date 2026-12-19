import { cueWarnings, describeCue, estimateSeconds } from './scriptsUtil';
import type { Cue, Step } from '../tour/types';

const step: Step = { id: 's', target: 's', enabled: true, title: 't', script: 'x' };

it('cueWarnings flags cues whose word was removed', () => {
  const st = { ...step, script: 'Pick a ring.', actions: [{ at: { word: 'Observatory' }, do: 'click', selector: 'x' } as Cue] };
  expect(cueWarnings(st)).toEqual([0]);
});
it('cueWarnings is empty when every word is present, and ignores fraction cues', () => {
  const st = { ...step, script: 'Open the Observatory ring.', actions: [{ at: { word: 'observatory' }, do: 'click' } as Cue, { at: { fraction: 1 }, do: 'clear' } as Cue] };
  expect(cueWarnings(st)).toEqual([]);
});
it('cueWarnings follows cue order for repeated words', () => {
  const st = { ...step, script: 'Tap here.', actions: [{ at: { word: 'here' }, do: 'click' } as Cue, { at: { word: 'here' }, do: 'hover' } as Cue] };
  expect(cueWarnings(st)).toEqual([1]);
});
it('estimateSeconds', () => {
  expect(estimateSeconds('a'.repeat(140), 1)).toBe(10);
  expect(estimateSeconds('a'.repeat(140), 2)).toBe(5);
});
it('describeCue', () => {
  expect(describeCue({ at: { word: 'Observatory' }, do: 'click', selector: '[data-chip="observatory"]' })).toBe('on "Observatory" → click [data-chip="observatory"]');
  expect(describeCue({ at: { fraction: 1 }, do: 'clear', selector: '#s' })).toBe('at end → clear #s');
  expect(describeCue({ at: { fraction: 0.5 }, do: 'rotate3d', value: '1.2' })).toBe('at 50% → rotate3d "1.2"');
});
