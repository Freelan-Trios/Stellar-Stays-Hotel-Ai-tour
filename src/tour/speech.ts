import type { AvatarId } from './types';

export interface SpeakOpts {
  rate: number; pitch?: number; voiceURI?: string;
  onStart(): void; onBoundary(charIndex: number): void; onEnd(): void;
}
export interface SpeechEngine { speak(text: string, o: SpeakOpts): void; pause(): void; resume(): void; cancel(): void; supported: boolean }

function synth(): SpeechSynthesis | undefined {
  return typeof window !== 'undefined' ? (window as { speechSynthesis?: SpeechSynthesis }).speechSynthesis : undefined;
}

// Chrome can garbage-collect an utterance mid-speech and never fire `end`; keep a reference.
let current: SpeechSynthesisUtterance | null = null;

export function webSpeechEngine(): SpeechEngine {
  const s = synth();
  const supported = !!s && typeof window.SpeechSynthesisUtterance === 'function';
  return {
    supported,
    speak(text, o) {
      if (!supported || !s) return;
      s.cancel();
      s.resume(); // Chrome/Safari keep `paused` across cancel(); a paused synth never starts the next utterance.
      const u = new SpeechSynthesisUtterance(text);
      u.rate = o.rate;
      u.pitch = o.pitch ?? 1;
      if (o.voiceURI) {
        const v = s.getVoices().find((x) => x.voiceURI === o.voiceURI);
        if (v) { u.voice = v; u.lang = v.lang; }
      }
      u.onstart = () => o.onStart();
      u.onboundary = (e) => { if (e.name === undefined || e.name === 'word') o.onBoundary(e.charIndex); };
      u.onend = () => { if (current === u) current = null; o.onEnd(); };
      u.onerror = (e) => {
        if (current === u) current = null;
        // "interrupted"/"canceled" come from our own cancel(); anything else ends the narration.
        if (e.error !== 'interrupted' && e.error !== 'canceled') o.onEnd();
      };
      current = u;
      s.speak(u);
    },
    pause() { s?.pause(); },
    resume() { s?.resume(); },
    cancel() { current = null; s?.cancel(); s?.resume(); },
  };
}

export function listVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  const s = synth();
  if (!s) return Promise.resolve([]);
  const now = s.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => { clearTimeout(t); s.removeEventListener?.('voiceschanged', done); resolve(s.getVoices()); };
    const t = setTimeout(done, timeoutMs);
    s.addEventListener?.('voiceschanged', done);
  });
}

const FEMALE = ['female', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'zira', 'aria', 'jenny', 'susan', 'serena', 'allison', 'ava', 'kate', 'libby', 'sonia', 'natasha'];
const MALE = ['male', 'daniel', 'alex', 'fred', 'david', 'mark', 'guy', 'ryan', 'thomas', 'george', 'oliver', 'rishi', 'aaron', 'arthur'];

export function guessVoiceGender(v: { name: string }): 'male' | 'female' | 'unknown' {
  const n = v.name.toLowerCase();
  if (FEMALE.some((k) => n.includes(k))) return 'female';
  if (MALE.some((k) => n.includes(k))) return 'male';
  return 'unknown';
}

export function voicesForAvatar<T extends { name: string; lang: string }>(voices: T[], avatar: AvatarId): T[] {
  const list = avatar === 'robot' ? [...voices] : voices.filter((v) => guessVoiceGender(v) === avatar);
  const en = (v: T) => (v.lang.toLowerCase().startsWith('en') ? 0 : 1);
  return list.map((v, i) => ({ v, i })).sort((a, b) => en(a.v) - en(b.v) || a.i - b.i).map((x) => x.v);
}

export function pitchFor(avatar: AvatarId): number {
  return avatar === 'robot' ? 0.8 : 1;
}
