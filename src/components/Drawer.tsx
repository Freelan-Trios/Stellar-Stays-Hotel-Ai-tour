import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { useTourRuntime } from '../tour/runtimeStore';

export function Drawer({ open, onClose, title, dataTour, children }: { open: boolean; onClose(): void; title: string; dataTour?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !useTourRuntime.getState().active) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="fixed inset-0 z-[60] bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            key="panel"
            role="dialog"
            aria-label={title}
            data-tour={dataTour}
            className="glass-strong fixed bottom-3 right-3 top-3 z-[61] flex w-[min(520px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px]"
            initial={{ x: 560, opacity: 0.4 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 560, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          >
            <div className="flex items-center justify-between px-6 pb-2 pt-5">
              <h2 className="text-2xl font-semibold">{title}</h2>
              <button type="button" data-tour-close={dataTour} onClick={onClose} aria-label="Close" className="glass grid h-10 w-10 place-items-center rounded-xl">✕</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
