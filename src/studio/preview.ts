import { create } from 'zustand';
import { createNarration, type Narration } from '../tour/cueScheduler';
import { pitchFor, webSpeechEngine } from '../tour/speech';
import type { AvatarId, GestureId } from '../tour/types';

const engine = webSpeechEngine();
let current: Narration | null = null;

interface PreviewState {
  word: string | null; key: number; speaking: boolean; gesture: GestureId | null;
  speak(text: string, o: { voiceURI?: string; avatarId: AvatarId; rate?: number }): void;
  stop(): void;
  flashGesture(g: GestureId | null): void;
}

/** Studio-only speech preview that drives the hero avatar's lip-sync. */
export const useStudioPreview = create<PreviewState>((set, get) => ({
  word: null, key: 0, speaking: false, gesture: null,
  speak(text, o) {
    current?.cancel();
    set({ speaking: true });
    const n = createNarration({
      text, cues: [], rate: o.rate ?? 1, pitch: pitchFor(o.avatarId), voiceURI: o.voiceURI, voiceOn: true, engine,
      onCue: () => {},
      onWord: (ci) => {
        const m = /[\p{L}\p{N}'’]+/u.exec(text.slice(Math.floor(ci)));
        set({ word: m ? m[0] : null, key: get().key + 1 });
      },
      onDone: () => set({ word: null, speaking: false }),
    });
    current = n;
    n.start();
  },
  stop() { current?.cancel(); current = null; set({ word: null, speaking: false }); },
  flashGesture(g) { set({ gesture: g }); },
}));
