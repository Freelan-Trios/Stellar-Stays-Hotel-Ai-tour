import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionEnabledNow } from './motion';

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;

export function initLenis(): Lenis | null {
  if (lenis || typeof window === 'undefined' || !motionEnabledNow()) return lenis;
  lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis() { return lenis; }

export function scrollToElement(el: Element, offset = -120): Promise<void> {
  return new Promise((resolve) => {
    const r = el.getBoundingClientRect();
    const centerOffset = Math.min(offset, -(window.innerHeight - r.height) / 2);
    if (lenis) {
      let resolved = false;
      const done = () => { if (!resolved) { resolved = true; resolve(); } };
      lenis.scrollTo(el as HTMLElement, { offset: r.height < window.innerHeight * 0.7 ? centerOffset : offset, duration: 0.9, onComplete: done });
      setTimeout(done, 1400);
      return;
    }
    el.scrollIntoView({ block: r.height < window.innerHeight * 0.7 ? 'center' : 'start', behavior: motionEnabledNow() ? 'smooth' : 'auto' });
    setTimeout(resolve, 400);
  });
}
