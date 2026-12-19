import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MotionState { studioMotion: boolean; setStudioMotion(on: boolean): void }
export const useMotionStore = create<MotionState>()(
  persist((set) => ({ studioMotion: true, setStudioMotion: (on) => set({ studioMotion: on }) }), { name: 'stellar-motion' }),
);

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Motion is enabled unless the OS asks for reduced motion or the Studio Motion toggle is off. */
export function useMotionPref() {
  const { studioMotion, setStudioMotion } = useMotionStore();
  const [reduced, setReduced] = useState(prefersReducedMotion());
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const fn = () => setReduced(mq.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  return { motionEnabled: studioMotion && !reduced, studioMotion, setStudioMotion };
}

export function motionEnabledNow(): boolean {
  return useMotionStore.getState().studioMotion && !prefersReducedMotion();
}
