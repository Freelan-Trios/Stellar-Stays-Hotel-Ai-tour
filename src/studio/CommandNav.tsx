import { useRef, useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ModeSwitcher } from './ModeSwitcher';
import { NamePlate } from './NamePlate';
import { PlaybackPopover } from './PlaybackPopover';
import { Toggle } from './Toggle';
import { accentOf, type StudioMode } from './modes';
import { useMotionPref } from '../lib/motion';
import { useTourConfig } from '../tour/configStore';
import { useStudioPreview } from './preview';
import { PAGE_LABELS } from '../tour/types';

export function CommandNav({ mode, onMode, onTestTour }: { mode: StudioMode; onMode(m: StudioMode): void; onTestTour(route: string): void }) {
  const { motionEnabled, studioMotion, setStudioMotion } = useMotionPref();
  const guide = useTourConfig((s) => s.draft.guide);
  const dirty = useTourConfig((s) => s.dirty);
  const preview = useStudioPreview();
  const [route, setRoute] = useState('/rooms');
  const bar = useRef<HTMLDivElement>(null);
  const sx = useSpring(useMotionValue(200), { stiffness: 200, damping: 26 });
  const sy = useSpring(useMotionValue(-60), { stiffness: 200, damping: 26 });
  const a = accentOf(mode);

  function spot(e: MouseEvent) {
    const r = bar.current?.getBoundingClientRect();
    if (!r || !motionEnabled) return;
    sx.set(e.clientX - r.left - 140);
    sy.set(e.clientY - r.top - 140);
  }

  return (
    <div
      ref={bar}
      onMouseMove={spot}
      className="prism-bar glass relative z-20 mx-auto mt-3.5 flex min-h-[72px] w-[min(1240px,calc(100%-28px))] flex-wrap items-center gap-3 overflow-visible rounded-[24px] px-3 py-3"
      style={{ ['--accent' as string]: a.accent }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]">
        <motion.div className="absolute h-[280px] w-[280px] rounded-full" style={{ x: sx, y: sy, background: 'radial-gradient(circle,rgba(255,255,255,.16),transparent 65%)' }} />
      </div>
      <ModeSwitcher mode={mode} onChange={onMode} />
      <div className="flex-1" />
      <NamePlate />
      <label className="flex items-center gap-2 text-[13px] text-[var(--muted)]">
        Motion <Toggle on={studioMotion} onChange={setStudioMotion} label="Motion" />
      </label>
      <button
        type="button"
        onClick={() => (preview.speaking ? preview.stop() : preview.speak(`Hi, I'm ${guide.name}. I'll be your guide aboard Stellar Stays.`, { voiceURI: guide.voiceURI, avatarId: guide.avatarId }))}
        className="glass flex h-11 items-center gap-2 rounded-[13px] px-3.5 text-[13px] font-semibold"
      >
        {preview.speaking ? '■ Stop' : '▶ Test Voice'}
      </button>
      <PlaybackPopover />
      <div className="flex items-center overflow-hidden rounded-[14px] shadow-[0_8px_26px_rgba(245,158,11,.45)]">
        <select aria-label="Page to test" value={route} onChange={(e) => setRoute(e.target.value)} className="h-[46px] bg-amber-300 pl-3 pr-1 text-xs font-semibold text-black outline-none">
          {Object.entries(PAGE_LABELS).map(([r, l]) => <option key={r} value={r}>{l}</option>)}
        </select>
        <button type="button" data-tour="studio-test-tour" aria-label={`Test tour${dirty ? " with unsaved draft" : ""}`} onClick={() => onTestTour(route)} className="h-[46px] bg-gradient-to-br from-amber-200 to-amber-500 px-5 text-sm font-bold text-black">
          ✦ Test Tour{dirty ? ' (draft)' : ''}
        </button>
      </div>
    </div>
  );
}
