const raf = (cb: () => void) =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : (setTimeout(cb, 16) as unknown as number);

const same = (a: DOMRect, b: DOMRect) =>
  Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

/** Resolves when the element's rect is unchanged across two consecutive frames, or at timeout. */
export function waitForSettle(el: Element, timeoutMs = 1500): Promise<DOMRect> {
  return new Promise((resolve) => {
    let last = el.getBoundingClientRect();
    let stable = 0;
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(el.getBoundingClientRect()); } };
    setTimeout(finish, timeoutMs);
    const loop = () => {
      if (done) return;
      const r = el.getBoundingClientRect();
      stable = same(r, last) ? stable + 1 : 0;
      last = r;
      if (stable >= 2) finish(); else raf(loop);
    };
    raf(loop);
  });
}
