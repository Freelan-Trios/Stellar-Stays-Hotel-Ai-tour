export interface Rect { x: number; y: number; width: number; height: number }
export interface PlacementInput {
  target: Rect;
  viewport: { width: number; height: number };
  guide: { width: number; height: number };
  panel: { width: number; height: number };
  /** Clearance kept around the target. Default 16. */
  margin?: number;
}
export type Side = 'left' | 'right' | 'top' | 'bottom';
export interface Placement { side: Side; guide: Rect; panel: Rect; hand: 'left' | 'right'; scale: number }

const PAD = 8;
const GAP = 12;
const SCALES = [1, 0.9, 0.8, 0.7, 0.6];

export function intersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function inflate(r: Rect, by: number): Rect {
  return { x: r.x - by, y: r.y - by, width: r.width + by * 2, height: r.height + by * 2 };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function clampRect(r: Rect, vw: number, vh: number): Rect {
  return {
    ...r,
    x: clamp(r.x, PAD, Math.max(PAD, vw - r.width - PAD)),
    y: clamp(r.y, PAD, Math.max(PAD, vh - r.height - PAD)),
  };
}

/** Guide positions on a side of the (inflated) target, best first. */
function guideCandidates(side: Side, T: Rect, w: number, h: number, vw: number, vh: number): Rect[] {
  const cx = T.x + T.width / 2;
  const cy = T.y + T.height / 2;
  if (side === 'right' || side === 'left') {
    const x = side === 'right' ? T.x + T.width : T.x - w;
    return [cy - h / 2, T.y, T.y + T.height - h, PAD, vh - h - PAD].map((y) => ({ x, y, width: w, height: h }));
  }
  const y = side === 'bottom' ? T.y + T.height : T.y - h;
  return [cx - w / 2, vw - w - PAD, PAD, T.x + T.width - w, T.x].map((x) => ({ x, y, width: w, height: h }));
}

function panelCandidates(side: Side, g: Rect, pw: number, ph: number, vw: number, vh: number): Rect[] {
  const away: Rect[] = [];
  const beside = {
    left: { x: g.x - GAP - pw, y: g.y + g.height / 2 - ph / 2 },
    right: { x: g.x + g.width + GAP, y: g.y + g.height / 2 - ph / 2 },
    above: { x: g.x + g.width / 2 - pw / 2, y: g.y - GAP - ph },
    below: { x: g.x + g.width / 2 - pw / 2, y: g.y + g.height + GAP },
  };
  // Prefer the slot facing away from the target, then the others.
  const order: (keyof typeof beside)[] =
    side === 'right' ? ['right', 'below', 'above', 'left']
      : side === 'left' ? ['left', 'below', 'above', 'right']
        : side === 'bottom' ? ['left', 'right', 'below', 'above']
          : ['left', 'right', 'above', 'below'];
  for (const k of order) away.push({ ...beside[k], width: pw, height: ph });
  // Upper-aligned variants next to the guide (useful when the guide is tall).
  away.push({ x: g.x - GAP - pw, y: g.y, width: pw, height: ph }, { x: g.x + g.width + GAP, y: g.y, width: pw, height: ph });
  away.push({ x: g.x - GAP - pw, y: g.y + g.height - ph, width: pw, height: ph }, { x: g.x + g.width + GAP, y: g.y + g.height - ph, width: pw, height: ph });
  // Viewport corners as a last resort.
  away.push(
    { x: PAD, y: vh - ph - PAD, width: pw, height: ph },
    { x: vw - pw - PAD, y: vh - ph - PAD, width: pw, height: ph },
    { x: PAD, y: PAD, width: pw, height: ph },
    { x: vw - pw - PAD, y: PAD, width: pw, height: ph },
  );
  return away;
}

function sideOrder(T: Rect, vw: number, vh: number, gw: number): Side[] {
  const space: Record<Side, number> = {
    left: T.x - PAD,
    right: vw - (T.x + T.width) - PAD,
    top: T.y - PAD,
    bottom: vh - (T.y + T.height) - PAD,
  };
  const horiz: Side[] = space.right >= space.left ? ['right', 'left'] : ['left', 'right'];
  const vert: Side[] = space.bottom >= space.top ? ['bottom', 'top'] : ['top', 'bottom'];
  return space[horiz[0]] >= gw ? [horiz[0], ...vert, horiz[1]] : [...vert, ...horiz];
}

function handFor(side: Side, target: Rect, g: Rect): 'left' | 'right' {
  if (side === 'right') return 'left';
  if (side === 'left') return 'right';
  return target.x + target.width / 2 < g.x + g.width / 2 ? 'left' : 'right';
}

/**
 * Places the guide on the side of the target with the most room (opposite the target),
 * and the panel next to the guide, so that neither covers the target.
 */
export function computePlacement(i: PlacementInput): Placement {
  const margin = i.margin ?? 16;
  const { width: vw, height: vh } = i.viewport;
  const T = inflate(i.target, margin);
  const sides = sideOrder(T, vw, vh, i.guide.width);
  let last: Placement | null = null;

  for (const scale of SCALES) {
    const gw = i.guide.width * scale;
    const gh = i.guide.height * scale;
    for (const side of sides) {
      for (const raw of guideCandidates(side, T, gw, gh, vw, vh)) {
        const g = clampRect(raw, vw, vh);
        if (intersects(g, T)) continue;
        for (const rawP of panelCandidates(side, g, i.panel.width, i.panel.height, vw, vh)) {
          const p = clampRect(rawP, vw, vh);
          if (!intersects(p, T) && !intersects(p, g)) return { side, guide: g, panel: p, hand: handFor(side, i.target, g), scale };
        }
        last ??= { side, guide: g, panel: clampRect(panelCandidates(side, g, i.panel.width, i.panel.height, vw, vh)[0], vw, vh), hand: handFor(side, i.target, g), scale };
      }
    }
  }
  if (last) return last;
  // Target fills the whole viewport: tuck the guide into the bottom-right corner.
  const gw = i.guide.width * 0.6, gh = i.guide.height * 0.6;
  const g = { x: vw - gw - PAD, y: vh - gh - PAD, width: gw, height: gh };
  return { side: 'right', guide: g, panel: clampRect({ x: g.x - GAP - i.panel.width, y: vh - i.panel.height - PAD, width: i.panel.width, height: i.panel.height }, vw, vh), hand: 'left', scale: 0.6 };
}
