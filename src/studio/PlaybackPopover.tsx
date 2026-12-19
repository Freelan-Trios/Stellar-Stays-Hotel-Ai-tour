import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useTourConfig } from '../tour/configStore';
import { RATE_MAX, RATE_MIN } from '../tour/types';
import { toast } from '../lib/toast';
import { Toggle } from './Toggle';

export function PlaybackPopover() {
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const pb = useTourConfig((s) => s.draft.playback);
  const { editDraft, save, resetToDefaults } = useTourConfig();
  const wrap = useRef<HTMLDivElement>(null);
  const set = (p: Partial<typeof pb>) => editDraft((d) => { d.playback = { ...d.playback, ...p }; });

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) { setOpen(false); setConfirmReset(false); } };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    window.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); window.removeEventListener('keydown', esc); };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button type="button" data-tour="studio-playback" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="glass flex h-11 items-center gap-2 rounded-[13px] px-3.5 text-[13px] font-semibold">
        ⚙ Playback <span aria-hidden>▾</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Playback settings"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            className="glass-strong absolute right-0 top-[54px] z-50 w-[290px] rounded-[18px] p-3.5"
          >
            {([
              ['Pop-up panel', 'panelVisible'],
              ['Voice narration', 'voiceOn'],
              ['Auto-advance', 'autoAdvance'],
            ] as const).map(([label, k]) => (
              <div key={k} className="flex items-center justify-between border-b border-[var(--glass-b)] px-0.5 py-2.5 text-[13px]">
                {label}
                <Toggle on={pb[k]} onChange={(v) => set({ [k]: v })} label={label} />
              </div>
            ))}
            <label className="block px-0.5 py-2.5 text-[13px]">
              <div className="flex justify-between"><span>Speed</span><b>{pb.rate.toFixed(2)}×</b></div>
              <input type="range" min={RATE_MIN} max={RATE_MAX} step={0.05} value={pb.rate} onChange={(e) => set({ rate: Number(e.target.value) })} className="mt-2 w-full accent-[var(--amber)]" aria-label="Narration speed" />
            </label>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => { save(); toast('Tour settings saved — the live tour is updated', 'success'); }} className="grad-btn h-9 flex-1 rounded-[10px] text-xs font-semibold">Save</button>
              {confirmReset ? (
                <button type="button" onClick={() => { resetToDefaults(); setConfirmReset(false); toast('Tour settings reset to defaults'); }} className="h-9 flex-1 rounded-[10px] border border-rose-400/50 bg-rose-500/15 text-xs font-semibold text-rose-500">Confirm reset</button>
              ) : (
                <button type="button" onClick={() => setConfirmReset(true)} className="h-9 flex-1 rounded-[10px] border border-[var(--glass-b)] bg-[var(--glass)] text-xs font-semibold">Reset</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
