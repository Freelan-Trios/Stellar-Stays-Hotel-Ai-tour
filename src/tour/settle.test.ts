import { waitForSettle } from './settle';

it('resolves once the rect is stable for two frames', async () => {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const rect = await waitForSettle(el, 1500);
  expect(rect).toBeDefined();
});

it('resolves at timeout even if rect keeps changing', async () => {
  vi.useFakeTimers();
  const el = document.createElement('div');
  let n = 0;
  el.getBoundingClientRect = () => ({ x: n++, y: 0, width: 10, height: 10, top: 0, left: n, right: n + 10, bottom: 10, toJSON() {} }) as DOMRect;
  const p = waitForSettle(el, 300);
  await vi.advanceTimersByTimeAsync(400);
  await expect(p).resolves.toBeDefined();
  vi.useRealTimers();
});
