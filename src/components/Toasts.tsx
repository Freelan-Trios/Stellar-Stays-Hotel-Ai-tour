import { AnimatePresence, motion } from 'framer-motion';
import { useToasts } from '../lib/toast';

export function Toasts() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed right-5 top-24 z-[2000] flex flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            onClick={() => dismiss(t.id)}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className={`glass-strong pointer-events-auto max-w-sm rounded-2xl px-4 py-3 text-left text-sm ${t.tone === 'error' ? 'border-rose-400/50' : t.tone === 'success' ? 'border-emerald-400/50' : ''}`}
          >
            {t.tone === 'error' ? '⚠ ' : t.tone === 'success' ? '✓ ' : '✦ '}
            {t.msg}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
