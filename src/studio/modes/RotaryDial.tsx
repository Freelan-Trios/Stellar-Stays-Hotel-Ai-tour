import { useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react';
import { motion } from 'framer-motion';
import { GuideCharacter } from '../../tour/avatars/GuideCharacter';
import type { AvatarId } from '../../tour/types';
import { useMotionPref } from '../../lib/motion';

const R = 400;
const STEP_DEG = 20;
const DRAG_PX_PER_STEP = 100;

export interface DialItem { id: AvatarId; label: string }

function offsetOf(i: number, sel: number, n: number) {
  let o = (((i - sel) % n) + n) % n;
  if (o > Math.floor(n / 2)) o -= n;
  return o;
}

export function RotaryDial({ items, value, onChange }: { items: DialItem[]; value: AvatarId; onChange(id: AvatarId): void }) {
  const { motionEnabled } = useMotionPref();
  const sel = Math.max(0, items.findIndex((x) => x.id === value));
  const n = items.length;
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const lastWheel = useRef(0);

  const go = (d: number) => onChange(items[(((sel + d) % n) + n) % n].id);

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  }
  function onWheel(e: WheelEvent) {
    const now = Date.now();
    if (now - lastWheel.current < 250) return;
    lastWheel.current = now;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (d) go(d > 0 ? 1 : -1);
  }
  function down(e: PointerEvent) {
    start.current = e.clientX;
    moved.current = false;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    if (Math.abs(dx) > 6) moved.current = true;
    setDrag(dx);
  }
  function up(e: PointerEvent) {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    setDrag(0);
    const steps = Math.round(-dx / DRAG_PX_PER_STEP);
    if (steps) go(steps);
  }

  const dragDeg = (drag / DRAG_PX_PER_STEP) * STEP_DEG;
  const pos = (offset: number) => {
    const a = ((-90 + offset * STEP_DEG + dragDeg) * Math.PI) / 180;
    return { x: Math.cos(a) * R, y: R + Math.sin(a) * R };
  };
  const spring = motionEnabled && start.current === null ? { type: 'spring' as const, stiffness: 260, damping: 26 } : { duration: 0 };
  const ghosts = n >= 3 ? [-2, 2] : [];

  return (
    <div className="absolute bottom-0 left-1/2 h-[170px] w-[760px] max-w-full -translate-x-1/2 select-none">
      <svg className="pointer-events-none absolute left-1/2 top-[30px] -translate-x-1/2 overflow-visible" width="760" height="140" aria-hidden>
        <path d={`M ${380 - 300} ${R - Math.sqrt(R * R - 300 * 300)} A ${R} ${R} 0 0 1 ${380 + 300} ${R - Math.sqrt(R * R - 300 * 300)}`} fill="none" stroke="var(--glass-b)" strokeWidth="1.5" transform={`translate(0 -0)`} />
      </svg>
      <div
        role="listbox"
        aria-label="Choose a guide"
        aria-activedescendant={`dial-${items[sel].id}`}
        tabIndex={0}
        onKeyDown={onKey}
        onWheel={onWheel}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="absolute inset-0 cursor-grab touch-none rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-[var(--cyan)] active:cursor-grabbing"
      >
        {ghosts.map((g) => {
          const it = items[(((sel + g) % n) + n) % n];
          const p = pos(g);
          return (
            <motion.div key={`ghost${g}`} aria-hidden className="glass pointer-events-none absolute left-1/2 top-[30px] -ml-[34px] -mt-[34px] grid h-[68px] w-[68px] place-items-center overflow-hidden rounded-[20px] opacity-40" initial={false} animate={{ x: p.x, y: p.y }} transition={spring}>
              <GuideCharacter avatarId={it.id} gesture="point" hand="right" speakingWord={null} rate={1} motion={false} still size={34} />
            </motion.div>
          );
        })}
        {items.map((it, i) => {
          const o = offsetOf(i, sel, n);
          const p = pos(o);
          const on = o === 0;
          return (
            <motion.button
              key={it.id}
              id={`dial-${it.id}`}
              type="button"
              role="option"
              aria-selected={on}
              aria-label={it.label}
              tabIndex={-1}
              onClick={() => { if (!moved.current) onChange(it.id); }}
              initial={false}
              animate={{ x: p.x, y: p.y, scale: on ? 1.15 : 1 }}
              transition={spring}
              className={`glass absolute left-1/2 top-[30px] -ml-[42px] -mt-[42px] grid h-[84px] w-[84px] place-items-center overflow-hidden rounded-[22px] ${on ? 'shadow-[0_0_0_2px_#c4b5fd,0_0_30px_rgba(139,92,246,.8)]' : ''}`}
            >
              <GuideCharacter avatarId={it.id} gesture="point" hand="right" speakingWord={null} rate={1} motion={false} still size={42} />
              <span className="absolute bottom-1 text-[10px] font-semibold">{it.label}</span>
            </motion.button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] tracking-[.12em] text-[var(--muted)]">DRAG · SCROLL · CLICK TO SELECT</div>
    </div>
  );
}
