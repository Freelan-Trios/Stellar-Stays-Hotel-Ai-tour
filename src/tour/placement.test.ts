import { computePlacement, inflate, intersects, type Rect } from './placement';

const base = { viewport: { width: 1440, height: 900 }, guide: { width: 210, height: 420 }, panel: { width: 440, height: 260 } };

const inView = (r: Rect, vw: number, vh: number) => {
  expect(r.x).toBeGreaterThanOrEqual(0);
  expect(r.y).toBeGreaterThanOrEqual(0);
  expect(r.x + r.width).toBeLessThanOrEqual(vw);
  expect(r.y + r.height).toBeLessThanOrEqual(vh);
};

it('target on the left → guide right, hand left', () => {
  const p = computePlacement({ ...base, target: { x: 100, y: 120, width: 500, height: 60 } });
  expect(p.side).toBe('right');
  expect(p.hand).toBe('left');
});
it('target on the right → guide left, hand right', () => {
  const p = computePlacement({ ...base, target: { x: 900, y: 300, width: 400, height: 200 } });
  expect(p.side).toBe('left');
  expect(p.hand).toBe('right');
});
it('full-width target → top/bottom', () => {
  const p = computePlacement({ ...base, target: { x: 20, y: 80, width: 1400, height: 200 } });
  expect(p.side).toBe('bottom');
});
it.each([
  [{ x: 100, y: 120, width: 500, height: 60 }],
  [{ x: 900, y: 600, width: 400, height: 250 }],
  [{ x: 20, y: 80, width: 1400, height: 200 }],
  [{ x: 500, y: 300, width: 300, height: 300 }],
  [{ x: 30, y: 30, width: 1380, height: 520 }],
])('guide and panel never overlap inflated target and stay in viewport (%o)', (target) => {
  const p = computePlacement({ ...base, target });
  const t = inflate(target, 16);
  expect(intersects(p.guide, t)).toBe(false);
  expect(intersects(p.panel, t)).toBe(false);
  expect(intersects(p.guide, p.panel)).toBe(false);
  inView(p.guide, 1440, 900);
  inView(p.panel, 1440, 900);
});
it('small viewport (768×1024) still returns in-viewport, non-overlapping rects', () => {
  const target = { x: 24, y: 140, width: 720, height: 300 };
  const p = computePlacement({ viewport: { width: 768, height: 1024 }, guide: base.guide, panel: { width: 380, height: 260 }, target });
  inView(p.guide, 768, 1024);
  inView(p.panel, 768, 1024);
  expect(intersects(p.guide, inflate(target, 16))).toBe(false);
  expect(intersects(p.panel, inflate(target, 16))).toBe(false);
});
it('target partly offscreen is clamped, not crashing', () => {
  const p = computePlacement({ ...base, target: { x: -50, y: -40, width: 300, height: 100 } });
  inView(p.guide, 1440, 900);
});
