import { create } from 'zustand';

export interface Toast { id: number; msg: string; tone: 'info' | 'error' | 'success' }
interface ToastState { toasts: Toast[]; push(msg: string, tone?: Toast['tone']): void; dismiss(id: number): void }
let next = 1;
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (msg, tone = 'info') => {
    const id = next++;
    set((s) => ({ toasts: [...s.toasts, { id, msg, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3800);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
export function toast(msg: string, tone: Toast['tone'] = 'info') { useToasts.getState().push(msg, tone); }
