import { visemesForWord, MOUTH } from './visemes';

it('visemesForWord maps vowel groups and ends closed', () => {
  expect(visemesForWord('Observatory')).toEqual(['round', 'wide', 'open', 'round', 'wide', 'closed']);
  expect(visemesForWord('hmm')).toEqual(['mid', 'closed']);
  expect(visemesForWord('')).toEqual(['closed']);
  expect(visemesForWord('see')).toEqual(['wide', 'closed']);
});
it('MOUTH has a shape for every viseme', () => {
  for (const v of ['closed', 'mid', 'open', 'wide', 'round'] as const) expect(MOUTH[v].ry).toBeGreaterThanOrEqual(0);
  expect(MOUTH.open.ry).toBeGreaterThan(MOUTH.closed.ry);
});
