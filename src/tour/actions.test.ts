import { closeCoveringDialogs, executeCue, UndoStack, type ActionCtx } from './actions';
import type { Cue } from './types';

const c = (x: Partial<Cue> & Pick<Cue, 'do'>): Cue => ({ at: { fraction: 0 }, ...x });
let yaw = 0;
function ctx(undo = new UndoStack()): ActionCtx {
  return { doc: document, undo, scrollTo: async () => {}, setRoomYaw: (r) => { yaw = r; }, typeCharMs: 35 };
}

beforeEach(() => { vi.useFakeTimers(); yaw = 0; document.body.innerHTML = ''; });
afterEach(() => vi.useRealTimers());

it('type writes char-by-char and undo restores', async () => {
  document.body.innerHTML = '<input name="guestName" value="x">';
  const input = document.querySelector('input')!;
  const seen: string[] = [];
  input.addEventListener('input', () => seen.push(input.value));
  const undo = new UndoStack();
  const p = executeCue(c({ do: 'type', selector: '[name=guestName]', value: 'Ava' }), ctx(undo));
  await vi.runAllTimersAsync();
  await p;
  expect(input.value).toBe('Ava');
  expect(seen).toEqual(['', 'A', 'Av', 'Ava']);
  undo.undoAll();
  expect(input.value).toBe('x');
});

it('hover adds tour-hover and undo removes it', async () => {
  document.body.innerHTML = '<div id="a"></div>';
  const el = document.getElementById('a')!;
  const enter = vi.fn();
  el.addEventListener('mouseenter', enter);
  const undo = new UndoStack();
  await executeCue(c({ do: 'hover', selector: '#a' }), ctx(undo));
  expect(el).toHaveClass('tour-hover');
  expect(enter).toHaveBeenCalled();
  undo.undoAll();
  expect(el).not.toHaveClass('tour-hover');
});

it('unhover removes tour-hover immediately', async () => {
  document.body.innerHTML = '<div id="a" class="tour-hover"></div>';
  await executeCue(c({ do: 'unhover', selector: '#a' }), ctx());
  expect(document.getElementById('a')).not.toHaveClass('tour-hover');
});

it('click with data-undo clicks the undo target on undoAll', async () => {
  document.body.innerHTML = '<button id="a" data-undo="#b"></button><button id="b"></button>';
  const a = vi.fn(), b = vi.fn();
  document.getElementById('a')!.addEventListener('click', a);
  document.getElementById('b')!.addEventListener('click', b);
  const undo = new UndoStack();
  await executeCue(c({ do: 'click', selector: '#a' }), ctx(undo));
  expect(a).toHaveBeenCalledTimes(1);
  expect(b).not.toHaveBeenCalled();
  undo.undoAll();
  expect(b).toHaveBeenCalledTimes(1);
});

it('closeDrawer clicks the close control', async () => {
  document.body.innerHTML = '<button data-tour-close="room-drawer" id="x"></button>';
  const fn = vi.fn();
  document.getElementById('x')!.addEventListener('click', fn);
  await executeCue(c({ do: 'closeDrawer', selector: '[data-tour-close="room-drawer"]' }), ctx());
  expect(fn).toHaveBeenCalled();
});

it('select sets value and undo restores', async () => {
  document.body.innerHTML = '<select name="roomId"><option value="a">a</option><option value="b">b</option></select>';
  const undo = new UndoStack();
  await executeCue(c({ do: 'select', selector: '[name=roomId]', value: 'b' }), ctx(undo));
  expect((document.querySelector('select') as HTMLSelectElement).value).toBe('b');
  undo.undoAll();
  expect((document.querySelector('select') as HTMLSelectElement).value).toBe('a');
});

it('missing selector resolves without throwing', async () => {
  await expect(executeCue(c({ do: 'click', selector: '#nope' }), ctx())).resolves.toBeUndefined();
});

it('rotate3d sets yaw and undo resets to 0', async () => {
  const undo = new UndoStack();
  await executeCue(c({ do: 'rotate3d', value: '1.2' }), ctx(undo));
  expect(yaw).toBeCloseTo(1.2);
  undo.undoAll();
  expect(yaw).toBe(0);
});

it('undoAll runs in LIFO order and continues after an error', () => {
  const order: number[] = [];
  const u = new UndoStack();
  u.push(() => order.push(1));
  u.push(() => { throw new Error('x'); });
  u.push(() => order.push(3));
  u.undoAll();
  expect(order).toEqual([3, 1]);
  u.undoAll();
  expect(order).toEqual([3, 1]);
});

it('type stops when the run is no longer live, so exit-undo sticks', async () => {
  vi.useFakeTimers();
  document.body.innerHTML = '<input id="f" value="orig">';
  const el = document.getElementById('f') as HTMLInputElement;
  let live = true;
  const undo = new UndoStack();
  const p = executeCue({ at: { fraction: 0 }, do: 'type', selector: '#f', value: 'Commander' }, {
    doc: document, undo, scrollTo: async () => {}, setRoomYaw: () => {}, typeCharMs: 10, isLive: () => live,
  });
  await vi.advanceTimersByTimeAsync(25);
  live = false;
  undo.undoAll();
  await vi.advanceTimersByTimeAsync(200);
  await p;
  expect(el.value).toBe('orig');
  vi.useRealTimers();
});

it('closeCoveringDialogs closes an open dialog that does not contain the target', () => {
  document.body.innerHTML = `
    <div data-tour="room-grid"></div>
    <div role="dialog" data-tour="room-drawer"><button data-tour-close="room-drawer"></button><p data-tour="inner"></p></div>`;
  const close = document.querySelector('[data-tour-close]') as HTMLButtonElement;
  const spy = vi.fn();
  close.addEventListener('click', spy);
  closeCoveringDialogs(document, document.querySelector('[data-tour="inner"]')!);
  expect(spy).not.toHaveBeenCalled();
  closeCoveringDialogs(document, document.querySelector('[data-tour="room-drawer"]')!);
  expect(spy).not.toHaveBeenCalled();
  closeCoveringDialogs(document, document.querySelector('[data-tour="room-grid"]')!);
  expect(spy).toHaveBeenCalledTimes(1);
});
