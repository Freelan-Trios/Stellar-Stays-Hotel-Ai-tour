import type { Cue } from './types';

export class UndoStack {
  private fns: (() => void)[] = [];
  push(fn: () => void) { this.fns.push(fn); }
  undoAll() {
    while (this.fns.length) {
      const fn = this.fns.pop()!;
      try { fn(); } catch (e) { if (import.meta.env.DEV) console.warn('[tour] undo failed', e); }
    }
  }
  get size() { return this.fns.length; }
}

export interface ActionCtx {
  doc: Document; undo: UndoStack;
  scrollTo(el: Element): Promise<void>;
  setRoomYaw(rad: number): void;
  typeCharMs?: number;
  /** False once the step run has ended; long actions stop early. */
  isLive?(): boolean;
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Sets a form value in a way React's onChange picks up. */
export function setNativeValue(el: Field, v: string): void {
  const proto = Object.getPrototypeOf(el) as object;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, v); else el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const isField = (el: Element): el is Field =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;

function fire(el: Element, ...types: string[]) {
  for (const t of types) {
    const E = t.startsWith('pointer') && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
    el.dispatchEvent(new E(t, { bubbles: t !== 'mouseenter' && t !== 'pointerenter' && t !== 'mouseleave' && t !== 'pointerleave' }));
  }
}

function pushClickUndo(el: Element, ctx: ActionCtx) {
  const sel = el.getAttribute('data-undo');
  if (!sel) return;
  ctx.undo.push(() => (ctx.doc.querySelector(sel) as HTMLElement | null)?.click());
}

/** Performs one tour demo action. Missing targets are skipped silently. */
export async function executeCue(cue: Cue, ctx: ActionCtx): Promise<void> {
  if (cue.do === 'rotate3d') {
    ctx.setRoomYaw(Number(cue.value ?? 0) || 0);
    ctx.undo.push(() => ctx.setRoomYaw(0));
    return;
  }
  const el = cue.selector ? ctx.doc.querySelector(cue.selector) : null;
  if (!el) {
    if (import.meta.env.DEV) console.warn('[tour] action target not found', cue);
    return;
  }
  switch (cue.do) {
    case 'scroll':
      await ctx.scrollTo(el);
      return;
    case 'hover':
      el.classList.add('tour-hover');
      fire(el, 'pointerenter', 'mouseenter', 'mouseover');
      ctx.undo.push(() => { el.classList.remove('tour-hover'); fire(el, 'pointerleave', 'mouseleave', 'mouseout'); });
      return;
    case 'unhover':
      el.classList.remove('tour-hover');
      fire(el, 'pointerleave', 'mouseleave', 'mouseout');
      return;
    case 'click':
    case 'openDrawer':
      pushClickUndo(el, ctx);
      (el as HTMLElement).click();
      return;
    case 'closeDrawer':
      (el as HTMLElement).click();
      return;
    case 'type': {
      if (!isField(el)) return;
      const original = el.value;
      ctx.undo.push(() => setNativeValue(el, original));
      (el as HTMLElement).focus?.();
      setNativeValue(el, '');
      const text = cue.value ?? '';
      for (let i = 1; i <= text.length; i++) {
        await sleep(ctx.typeCharMs ?? 35);
        if (ctx.isLive && !ctx.isLive()) return;
        setNativeValue(el, text.slice(0, i));
      }
      return;
    }
    case 'clear':
    case 'select': {
      if (!isField(el)) return;
      const original = el.value;
      ctx.undo.push(() => setNativeValue(el, original));
      setNativeValue(el, cue.do === 'clear' ? '' : cue.value ?? '');
      return;
    }
  }
}

/** Closes open dialogs (drawers) that would cover a target outside them, e.g. after Prev. */
export function closeCoveringDialogs(doc: Document, target: Element): void {
  doc.querySelectorAll<HTMLElement>('[role="dialog"][data-tour]').forEach((d) => {
    if (d === target || d.contains(target)) return;
    const id = d.getAttribute('data-tour');
    (doc.querySelector(`[data-tour-close="${id}"]`) as HTMLElement | null)?.click();
  });
}
