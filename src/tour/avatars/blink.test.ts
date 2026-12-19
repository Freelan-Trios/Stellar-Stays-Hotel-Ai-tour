import { nextBlink } from './blink';

it('nextBlink bounds', () => {
  expect(nextBlink(() => 0).delayMs).toBe(2000);
  expect(nextBlink(() => 0.999).delayMs).toBeLessThan(6000);
  expect(nextBlink(() => 0.1).double).toBe(true);
  expect(nextBlink(() => 0.5).double).toBe(false);
});
