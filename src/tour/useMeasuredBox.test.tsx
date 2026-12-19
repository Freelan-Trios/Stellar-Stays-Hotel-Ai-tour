import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { useMeasuredBox } from './useMeasuredBox';

let observed: Element[] = [];
let trigger: () => void = () => {};
class RO { cb: () => void; constructor(cb: () => void) { this.cb = cb; trigger = cb; } observe(el: Element) { observed.push(el); } disconnect() {} }

it('measures an element that mounts after the first render', () => {
  observed = [];
  vi.stubGlobal('ResizeObserver', RO);
  let show!: (v: boolean) => void;
  let box = { width: 0, height: 0 };
  function C() {
    const [on, setOn] = useState(false);
    show = setOn;
    const [ref, b] = useMeasuredBox({ width: 440, height: 260 });
    box = b;
    return on ? <div ref={ref} /> : null;
  }
  render(<C />);
  expect(observed).toHaveLength(0);
  const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 300, height: 420 } as DOMRect);
  act(() => show(true));
  expect(observed).toHaveLength(1);
  expect(box).toEqual({ width: 300, height: 420 });
  spy.mockReturnValue({ width: 300, height: 500 } as DOMRect);
  act(() => trigger());
  expect(box).toEqual({ width: 300, height: 500 });
  spy.mockRestore();
  vi.unstubAllGlobals();
});

it('does not loop when a parent wraps the ref in an inline callback', () => {
  vi.stubGlobal('ResizeObserver', RO);
  let n = 0;
  const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ width: 300 + (n++ % 2), height: 400 } as DOMRect));
  function C() {
    const [ref] = useMeasuredBox({ width: 440, height: 260 });
    return <div ref={(el) => ref(el)} />;
  }
  expect(() => render(<C />)).not.toThrow();
  spy.mockRestore();
  vi.unstubAllGlobals();
});
