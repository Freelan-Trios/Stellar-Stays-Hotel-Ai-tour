import { forwardRef, useCallback, useEffect, useRef, type KeyboardEvent } from 'react';
import type { Playback } from './types';
import { RATE_MAX, RATE_MIN } from './types';

export interface GuidePanelProps {
  kicker: string; title: string; script: string; spokenChar: number; tip?: string;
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

const btn = 'grid h-[34px] min-w-[34px] place-items-center whitespace-nowrap rounded-[10px] border border-[var(--glass-b)] bg-[var(--glass)] px-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--cyan)]';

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

  // Keep keyboard focus inside the panel.
  function trap(e: KeyboardEvent) {
    if (e.key !== 'Tab' || !boxRef.current) return;
    const f = [...boxRef.current.querySelectorAll<HTMLElement>('button')];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  return (
    <div
      ref={setBox}
      role="dialog"
      aria-label={`Guided tour: ${p.title}`}
      onKeyDown={trap}
      className="glass-strong w-[440px] max-w-[calc(100vw-16px)] rounded-[22px] p-[18px] pb-3.5"
    >
      <div className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--cyan)]">{p.kicker}</div>
      <h3 className="mb-2 mt-1.5 text-xl font-semibold">{p.title}</h3>
      <p className="text-[14.5px] leading-relaxed">
        {said && <span className="rounded bg-gradient-to-r from-violet-500/45 to-cyan-400/35 px-0.5">{said}</span>}
        <span className="opacity-55">{rest}</span>
      </p>
      {p.tip && (
        <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-[13px] text-amber-700 dark:text-amber-200">
          <span aria-hidden>💡 </span>{p.tip}
        </div>
      )}
      <div className="mt-3.5 flex items-center gap-1.5 border-t border-[var(--glass-b)] pt-3">
        <button type="button" className={btn} onClick={p.onPrev} disabled={p.index === 0} aria-label="Previous section">◀</button>
        <button type="button" className={btn} onClick={p.onTogglePause} aria-label={p.paused ? 'Resume' : 'Pause'}>{p.paused ? '▶' : '❚❚'}</button>
        <button ref={nextRef} type="button" className={`${btn} grad-btn border-0 ${p.done && !p.playback.autoAdvance ? 'animate-pulse' : ''}`} onClick={p.onNext}>
          {p.index + 1 === p.count ? 'Finish ✓' : 'Next ▶'}
        </button>
        <button type="button" className={btn} onClick={p.onToggleVoice} aria-pressed={p.playback.voiceOn} aria-label={p.playback.voiceOn ? 'Mute voice' : 'Turn voice on'}>{p.playback.voiceOn ? '🔊' : '🔇'}</button>
        <button type="button" className={btn} onClick={() => p.onRate(nextRate)} aria-label={`Speed ${p.playback.rate}x, change`}>{p.playback.rate}×</button>
        <button type="button" className={`${btn} ${p.playback.autoAdvance ? '!border-[var(--cyan)] text-[var(--cyan)]' : ''}`} onClick={p.onToggleAuto} aria-pressed={p.playback.autoAdvance} title="Auto-advance">Auto</button>
        {p.canHide && <button type="button" className={btn} onClick={p.onHide} title="Hide panel">▁ Hide</button>}
        <button type="button" className={btn} onClick={p.onClose} aria-label="End tour">✕</button>
        <div className="ml-auto flex gap-1" aria-hidden>
          {Array.from({ length: p.count }, (_, i) => (
            <i key={i} className={`block h-1.5 rounded ${i === p.index ? 'w-[18px] bg-[var(--cyan)]' : 'w-1.5 bg-[var(--glass-b)]'}`} />
          ))}
        </div>
      </div>
    </div>
  );
});
