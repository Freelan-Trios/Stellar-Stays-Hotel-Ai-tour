import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { MODES, type StudioMode } from './modes';
import { useMotionPref } from '../lib/motion';

function Magnetic({ children, active, onSelect, id, label, motionOn }: { children: React.ReactNode; active: boolean; onSelect(): void; id: StudioMode; label: string; motionOn: boolean }) {
  const x = useSpring(0, { stiffness: 300, damping: 18 });
  const y = useSpring(0, { stiffness: 300, damping: 18 });
  function move(e: MouseEvent<HTMLButtonElement>) {
    if (!motionOn) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.15)));
    y.set(Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.2)));
  }
  return (
    <motion.button
      type="button"
      role="tab"
      id={`studio-tab-${id}`}
      aria-selected={active}
      aria-controls="studio-panel"
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      onMouseMove={move}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ x, y }}
      className={`relative z-[1] flex h-11 w-[108px] items-center justify-center gap-1.5 rounded-[13px] text-sm font-semibold transition-colors ${active ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
    >
      <span aria-hidden>{children}</span>
      {label}
    </motion.button>
  );
}

export function ModeSwitcher({ mode, onChange }: { mode: StudioMode; onChange(m: StudioMode): void }) {
  const { motionEnabled } = useMotionPref();
  const track = useRef<HTMLDivElement>(null);
  const tx = useMotionValue(-100);
  const t1x = useSpring(tx, { stiffness: 260, damping: 24 });
  const t2x = useSpring(tx, { stiffness: 140, damping: 22 });
  const t3x = useSpring(tx, { stiffness: 70, damping: 20 });
  const ty = useMotionValue(26);
  const active = MODES.find((m) => m.id === mode)!;

  function onKey(e: KeyboardEvent) {
    const i = MODES.findIndex((m) => m.id === mode);
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = MODES[(i + d + MODES.length) % MODES.length];
    onChange(next.id);
    requestAnimationFrame(() => document.getElementById(`studio-tab-${next.id}`)?.focus());
  }
  function trail(e: MouseEvent) {
    const r = track.current?.getBoundingClientRect();
    if (!r || !motionEnabled) return;
    tx.set(e.clientX - r.left);
    ty.set(e.clientY - r.top);
  }

  return (
    <div data-tour="studio-modes" className="rounded-[20px] border border-[var(--glass-b)] bg-white/[.03] p-[3px] shadow-[inset_0_0_0_3px_rgba(255,255,255,.02)]">
      <div
        ref={track}
        role="tablist"
        aria-label="Studio modes"
        onKeyDown={onKey}
        onMouseMove={trail}
        onMouseLeave={() => tx.set(-100)}
        className="relative flex overflow-hidden rounded-[17px] border border-[var(--glass-b)] bg-[var(--glass)] p-[5px]"
      >
        {[t1x, t2x, t3x].map((mx, i) => (
          <motion.span key={i} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full" style={{ x: mx, y: ty, width: 10 - i * 2, height: 10 - i * 2, marginLeft: -(5 - i), marginTop: -(5 - i), background: active.accent, opacity: 0.35 - i * 0.1, filter: 'blur(2px)' }} />
        ))}
        {MODES.map((m) => (
          <div key={m.id} className="relative">
            {mode === m.id && (
              <motion.span
                layoutId="studio-mode-pill"
                className="absolute inset-0 rounded-[13px]"
                transition={motionEnabled ? { type: 'spring', stiffness: 500, damping: 32 } : { duration: 0 }}
                style={{ background: `linear-gradient(135deg,${m.accent},${m.accent2})`, boxShadow: `0 6px 24px ${m.accent}99, inset 0 1px 0 rgba(255,255,255,.4)` }}
              />
            )}
            <Magnetic id={m.id} label={m.label} active={mode === m.id} onSelect={() => onChange(m.id)} motionOn={motionEnabled}>{m.icon}</Magnetic>
          </div>
        ))}
      </div>
    </div>
  );
}
