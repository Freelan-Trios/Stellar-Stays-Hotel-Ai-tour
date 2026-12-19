import { useCallback, useEffect, useRef, useState } from 'react';

export interface Box { width: number; height: number }

/** Callback ref that measures its element when it first mounts and whenever it resizes.
 *  Detach/re-attach of the same element (inline ref wrappers) is a no-op, so it can't loop. */
export function useMeasuredBox(initial: Box): [(el: HTMLElement | null) => void, Box] {
  const [box, setBox] = useState(initial);
  const ro = useRef<ResizeObserver | null>(null);
  const node = useRef<HTMLElement | null>(null);
  const ref = useCallback((el: HTMLElement | null) => {
    if (!el || el === node.current) return;
    node.current = el;
    ro.current?.disconnect();
    ro.current = null;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox((b) => (Math.abs(b.width - r.width) < 1 && Math.abs(b.height - r.height) < 1 ? b : { width: r.width, height: r.height }));
    };
    measure();
    if (typeof ResizeObserver === 'function') {
      ro.current = new ResizeObserver(measure);
      ro.current.observe(el);
    }
  }, []);
  useEffect(() => () => ro.current?.disconnect(), []);
  return [ref, box];
}
