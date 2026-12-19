import { motion } from 'framer-motion';
import { useId } from 'react';
import type { Rect } from './placement';

const PAD = 10;

export function Spotlight({ rect, motionOn }: { rect: Rect | null; motionOn: boolean }) {
  const id = `spot${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const r = rect ? { x: rect.x - PAD, y: rect.y - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2, width: 0, height: 0 };
  const t = motionOn ? { type: 'spring' as const, stiffness: 170, damping: 26 } : { duration: 0 };
  return (
    <svg className="pointer-events-none fixed inset-0 h-full w-full" aria-hidden>
      <defs>
        <mask id={id}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <motion.rect initial={false} animate={r} transition={t} rx={18} fill="black" />
        </mask>
        <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <rect x="0" y="0" width="100%" height="100%" fill="var(--shade)" mask={`url(#${id})`} />
      <motion.rect initial={false} animate={r} transition={t} rx={18} fill="none" stroke="#8b5cf6" strokeWidth={6} opacity={0.7} filter={`url(#${id}-glow)`} />
      <motion.rect initial={false} animate={r} transition={t} rx={18} fill="none" stroke="rgba(255,255,255,.92)" strokeWidth={2} />
    </svg>
  );
}
