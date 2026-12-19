import { Canvas, type CanvasProps } from '@react-three/fiber';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMotionPref } from '../lib/motion';
import { useSceneControl } from './sceneControl';

/** R3F canvas that stops rendering when off-screen, renders on demand when motion is off,
 *  and ignores the pointer while a tour runs. */
export function LazyCanvas({ children, className = '', ...rest }: Omit<CanvasProps, 'children'> & { children: ReactNode; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const { motionEnabled } = useMotionPref();
  const tourActive = useSceneControl((s) => s.tourActive);
  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className={`h-full w-full ${className}`} style={{ pointerEvents: tourActive ? 'none' : undefined }}>
      <Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true }} frameloop={!visible ? 'never' : motionEnabled ? 'always' : 'demand'} {...rest}>
        {children}
      </Canvas>
    </div>
  );
}
