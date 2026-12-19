import { forwardRef, useCallback, useEffect, useRef, type KeyboardEvent } from 'react';
import type { Playback } from './types';
import { RATE_MAX, RATE_MIN } from './types';

export interface GuidePanelProps {
  kicker: string; title: string; script: string; spokenChar: number; tip?: string; guideName: string;
  index: number; count: number; paused: boolean; done: boolean; playback: Playback;
  onPrev(): void; onNext(): void; onTogglePause(): void; onToggleVoice(): void; onRate(r: number): void; onToggleAuto(): void;
  onHide(): void; onClose(): void; canHide: boolean;
}

function spokenSplit(script: string, at: number): [string, string] {
  if (at <= 0) return ['', script];
  // extend to the end of the word being spoken
  const m = /[^\s]*/.exec(script.slice(at));
  const end = Math.min(script.length, at + (m ? m[0].length : 0));
  return [script.slice(0, end), script.slice(end)];
}

const I = (d: string, fill = false) => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICON = {
  prev: I('M15 18l-6-6 6-6'),
  next: I('M5 12h14M13 6l6 6-6 6'),
  pause: I('M7 5h3v14H7zM14 5h3v14h-3z', true),
  play: I('M8 5v14l11-7z', true),
  vol: I('M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13'),
  mute: I('M11 5L6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6'),
  auto: I('M4 12a8 8 0 0113.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.7L4 15.5M4 20v-4.5h4.5'),
  min: I('M5 12h14'),
  close: I('M6 6l12 12M18 6L6 18'),
  check: I('M5 12.5l4.5 4.5L19 7.5'),
};

const iconBtn = 'grid h-9 w-9 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--glass)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cyan)] disabled:pointer-events-none disabled:opacity-35';
const seg = 'flex h-8 items-center gap-1 rounded-[9px] px-2 text-[12px] font-semibold transition hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cyan)]';

function Wave({ active }: { active: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className={`block w-[3px] rounded-full bg-[var(--cyan)] ${active ? 'animate-[hud-wave_0.9s_ease-in-out_infinite]' : ''}`}
          style={{ height: 4, animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  );
}

export const GuidePanel = forwardRef<HTMLDivElement, GuidePanelProps>(function GuidePanel(p, ref) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const setBox = useCallback((el: HTMLDivElement | null) => {
    boxRef.current = el;
    if (typeof ref === 'function') ref(el); else if (ref) ref.current = el;
  }, [ref]);
  useEffect(() => { nextRef.current?.focus({ preventScroll: true }); }, [p.index]);
  const [said, rest] = spokenSplit(p.script, p.spokenChar);
  const rates = [0.75, 1, 1.25, 1.5].filter((r) => r >= RATE_MIN && r <= RATE_MAX);
  const nextRate = rates[(rates.indexOf(p.playback.rate) + 1) % rates.length] ?? 1;
  const last = p.index + 1 === p.count;
  const voiceOn = p.playback.voiceOn;
  const status = p.done ? 'Finished — ready when you are' : p.paused ? 'Paused' : voiceOn ? `${p.guideName} is speaking` : 'Voice off — reading along';
  const speaking = !p.done && !p.paused;

  // Keep keyboard focus inside the panel.
  function trap(e: KeyboardEvent) {
    if (e.key !== 'Tab' || !boxRef.current) return;
    const f = [...boxRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')];
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }

  return (
    <div
      ref={setBox}
      role="dialog"
      aria-label={`Guided tour: ${p.title}`}
      onKeyDown={trap}
      className="glass-strong w-[440px] max-w-[calc(100vw-16px)] overflow-hidden rounded-[22px]"
    >
      {/* Header: where you are + window controls */}
      <header className="px-[18px] pt-3.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--cyan)]">{p.kicker}</span>
          <span className="text-[11px] font-medium text-[var(--muted)]">· {p.index + 1} of {p.count}</span>
          <div className="ml-auto -mr-2 flex">
            {p.canHide && <button type="button" className={`${iconBtn} h-8 w-8`} onClick={p.onHide} aria-label="Hide panel" title="Hide panel">{ICON.min}</button>}
            <button type="button" className={`${iconBtn} h-8 w-8`} onClick={p.onClose} aria-label="End tour" title="End tour (Esc)">{ICON.close}</button>
          </div>
        </div>
        <div role="progressbar" aria-label="Tour progress" aria-valuemin={1} aria-valuemax={p.count} aria-valuenow={p.index + 1} className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--glass-b)]">
          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-[width] duration-500" style={{ width: `${((p.index + 1) / p.count) * 100}%` }} />
        </div>
      </header>

      {/* Body: title, live status, spoken script, tip */}
      <div className="px-[18px] pb-4 pt-3">
        <h3 className="text-[19px] font-semibold leading-tight">{p.title}</h3>
        <div role="status" className="mt-1.5 flex items-center gap-2 text-[11.5px] font-medium text-[var(--muted)]">
          {p.done ? <span className="text-emerald-500">{ICON.check}</span> : <Wave active={speaking && voiceOn} />}
          {status}
        </div>
        <p className="mt-2.5 text-[14.5px] leading-relaxed">
          {said && <span className="rounded bg-gradient-to-r from-violet-500/45 to-cyan-400/35 px-0.5">{said}</span>}
          <span className={said ? 'opacity-55' : ''}>{rest}</span>
        </p>
        {p.tip && (
          <div className="mt-3 flex gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-[13px] text-amber-700 dark:text-amber-200">
            <span aria-hidden>💡</span><span>{p.tip}</span>
          </div>
        )}
      </div>

      {/* Footer: audio settings (left) · navigation (right) */}
      <footer className="flex items-center gap-2 border-t border-[var(--glass-b)] bg-[var(--glass)] px-3 py-2.5">
        <div role="group" aria-label="Audio settings" className="flex items-center rounded-[11px] border border-[var(--glass-b)] p-0.5 text-[var(--muted)]">
          <button type="button" className={`${seg} ${voiceOn ? '' : 'bg-rose-500/15 text-rose-500'}`} onClick={p.onToggleVoice} aria-pressed={!voiceOn} aria-label={voiceOn ? 'Mute voice' : 'Turn voice on'} title={voiceOn ? 'Mute' : 'Unmute'}>
            {voiceOn ? ICON.vol : ICON.mute}
          </button>
          <button type="button" className={`${seg} tabular-nums`} onClick={() => p.onRate(nextRate)} aria-label={`Speed ${p.playback.rate}x, change`} title="Speaking speed">{p.playback.rate}×</button>
          <button type="button" className={`${seg} ${p.playback.autoAdvance ? 'bg-cyan-400/15 text-[var(--cyan)]' : ''}`} onClick={p.onToggleAuto} aria-pressed={p.playback.autoAdvance} aria-label="Auto-advance" title="Auto-advance to the next section">
            {ICON.auto}<span className="max-[380px]:hidden">Auto</span>
          </button>
        </div>
        <div role="group" aria-label="Tour navigation" className="ml-auto flex items-center gap-1">
          <button type="button" className={iconBtn} onClick={p.onPrev} disabled={p.index === 0} aria-label="Previous section" title="Back (←)">{ICON.prev}</button>
          <button type="button" className={iconBtn} onClick={p.onTogglePause} aria-label={p.paused ? 'Resume' : 'Pause'} title={p.paused ? 'Resume (Space)' : 'Pause (Space)'}>{p.paused ? ICON.play : ICON.pause}</button>
          <button
            ref={nextRef}
            type="button"
            onClick={p.onNext}
            title="Next (→)"
            className={`grad-btn ml-1 flex h-9 items-center gap-1.5 rounded-xl px-4 text-[13px] font-semibold ${p.done && !p.playback.autoAdvance ? 'animate-pulse' : ''}`}
          >
            {last ? <>Finish {ICON.check}</> : <>Next {ICON.next}</>}
          </button>
        </div>
      </footer>
    </div>
  );
});
