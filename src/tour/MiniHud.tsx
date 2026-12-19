import { forwardRef } from 'react';
import type { AvatarId } from './types';

export interface MiniHudProps {
  name: string; avatarId: AvatarId; speaking: boolean; index: number; count: number; paused: boolean; canShow: boolean;
  onTogglePause(): void; onNext(): void; onShow(): void; onClose(): void;
}
const face: Record<AvatarId, string> = { robot: '🤖', female: '👩‍🚀', male: '👨‍🚀' };
const btn = 'grid h-8 min-w-8 place-items-center whitespace-nowrap rounded-full border border-[var(--glass-b)] bg-[var(--glass)] px-2.5 text-xs font-semibold';

export const MiniHud = forwardRef<HTMLDivElement, MiniHudProps>(function MiniHud(p, ref) {
  return (
    <div ref={ref} role="toolbar" aria-label="Tour controls" className="glass-strong flex items-center gap-2.5 rounded-full py-2 pl-2 pr-2.5">
      <span className="grid h-[34px] w-[34px] place-items-center rounded-full bg-gradient-to-br from-indigo-800 to-cyan-700 text-base">{face[p.avatarId]}</span>
      <b className="text-[13px] font-semibold">{p.name}</b>
      <span className="flex h-3.5 items-center gap-0.5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className="block w-[3px] rounded bg-[var(--cyan)]" style={{ height: p.speaking && !p.paused ? undefined : 3, animation: p.speaking && !p.paused ? `hud-wave 1s ${i * 0.15}s infinite ease-in-out` : 'none' }} />
        ))}
      </span>
      <span className="text-xs text-[var(--muted)]">{p.index + 1} / {p.count}</span>
      <button type="button" className={btn} onClick={p.onTogglePause} aria-label={p.paused ? 'Resume' : 'Pause'}>{p.paused ? '▶' : '❚❚'}</button>
      <button type="button" className={`${btn} grad-btn border-0`} onClick={p.onNext} aria-label="Next section">▶▶</button>
      {p.canShow && <button type="button" className={btn} onClick={p.onShow}>Show panel</button>}
      <button type="button" className={btn} onClick={p.onClose} aria-label="End tour">✕</button>
    </div>
  );
});
