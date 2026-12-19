import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTourConfig } from '../../tour/configStore';
import { useMotionPref } from '../../lib/motion';
import { useStudioPreview } from '../preview';
import { AVATAR_ORDER, PERSONAS } from '../personas';
import { selectAvatar } from '../selectAvatar';
import { RotaryDial } from './RotaryDial';

export function AvatarsMode() {
  const avatarId = useTourConfig((s) => s.draft.guide.avatarId);
  const { motionEnabled } = useMotionPref();
  const p = PERSONAS[avatarId];
  const idx = AVATAR_ORDER.indexOf(avatarId);
  const step = (d: number) => selectAvatar(AVATAR_ORDER[(idx + d + AVATAR_ORDER.length) % AVATAR_ORDER.length]);

  // Occasional idle wave from the hero avatar.
  useEffect(() => {
    if (!motionEnabled) return;
    const id = setInterval(() => {
      const prev = useStudioPreview.getState();
      if (prev.speaking) return;
      prev.flashGesture('wave');
      setTimeout(() => useStudioPreview.getState().flashGesture(null), 1800);
    }, 8000);
    return () => { clearInterval(id); useStudioPreview.getState().flashGesture(null); };
  }, [motionEnabled]);

  return (
    <>
      <motion.div key={avatarId} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="absolute left-2 top-16 w-[290px] max-lg:hidden">
        <div className="text-[11px] font-semibold uppercase tracking-[.16em]" style={{ color: 'var(--accent)' }}>Guide 0{idx + 1} / 0{AVATAR_ORDER.length}</div>
        <h2 className="mb-1 mt-2 text-5xl font-bold leading-none">{p.name}</h2>
        <div className="text-sm font-medium text-[var(--muted)]">{p.role}</div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{p.description}</p>
        <div className="mt-5 grid gap-2.5">
          {p.stats.map(([k, v]) => (
            <div key={k}>
              <div className="flex justify-between text-xs text-[var(--muted)]"><span>{k}</span><span>{v}</span></div>
              <div className="mt-1 h-1.5 overflow-hidden rounded bg-[var(--glass-b)]">
                <motion.i className="block h-full bg-gradient-to-r from-violet-500 to-cyan-400" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.6 }} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
      <button type="button" aria-label="Previous guide" onClick={() => step(-1)} className="glass absolute left-[calc(50%-290px)] top-[40%] z-[3] grid h-[60px] w-[60px] place-items-center rounded-full text-2xl">‹</button>
      <button type="button" aria-label="Next guide" onClick={() => step(1)} className="glass absolute right-[calc(50%-290px)] top-[40%] z-[3] grid h-[60px] w-[60px] place-items-center rounded-full text-2xl">›</button>
      <RotaryDial items={AVATAR_ORDER.map((id) => ({ id, label: PERSONAS[id].name }))} value={avatarId} onChange={selectAvatar} />
    </>
  );
}
