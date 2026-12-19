import { useEffect, useId, useRef, useState } from 'react';
import type { AvatarId, GestureId } from '../types';
import { CHARS_PER_SEC } from '../cueScheduler';
import { GESTURES, RELAXED } from './gestures';
import { BLINK_CLOSE_MS, nextBlink } from './blink';
import { MOUTH, visemesForWord, type Viseme } from './visemes';
import { Robot } from './Robot';
import { Human } from './Human';

export interface GuideCharacterProps {
  avatarId: AvatarId;
  gesture: GestureId;
  /** Which way the gesturing hand points. 'left' mirrors the figure. */
  hand: 'left' | 'right';
  speakingWord: string | null;
  /** Changes on every spoken word so repeated words re-trigger the mouth. */
  wordKey?: number;
  rate: number;
  motion: boolean;
  size?: number;
  className?: string;
  /** Hold the gesture still (e.g. thumbnails). */
  still?: boolean;
}

function useBlink() {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const { delayMs, double } = nextBlink();
      t = setTimeout(() => {
        if (!alive) return;
        setClosed(true);
        t = setTimeout(() => {
          setClosed(false);
          if (double) {
            t = setTimeout(() => {
              setClosed(true);
              t = setTimeout(() => { setClosed(false); schedule(); }, BLINK_CLOSE_MS);
            }, 160);
          } else schedule();
        }, BLINK_CLOSE_MS);
      }, delayMs);
    };
    schedule();
    return () => { alive = false; clearTimeout(t); };
  }, []);
  return closed;
}

function useViseme(word: string | null, key: number | undefined, rate: number): Viseme {
  const [v, setV] = useState<Viseme>('closed');
  useEffect(() => {
    if (!word) { setV('closed'); return; }
    const seq = visemesForWord(word);
    const total = Math.max(180, (word.length / (CHARS_PER_SEC * rate)) * 1000);
    const stepMs = total / seq.length;
    let i = 0;
    setV(seq[0]);
    const id = setInterval(() => {
      i++;
      if (i >= seq.length) { clearInterval(id); return; }
      setV(seq[i]);
    }, stepMs);
    return () => clearInterval(id);
  }, [word, key, rate]);
  return v;
}

function usePoseIndex(period: number | undefined, on: boolean) {
  const [i, setI] = useState(0);
  const ref = useRef(0);
  useEffect(() => {
    if (!on || !period) { setI(0); return; }
    const id = setInterval(() => { ref.current = 1 - ref.current; setI(ref.current); }, period);
    return () => clearInterval(id);
  }, [period, on]);
  return i;
}

export function GuideCharacter({ avatarId, gesture, hand, speakingWord, wordKey, rate, motion, size = 210, className = '', still = false }: GuideCharacterProps) {
  const uid = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const eyesClosed = useBlink();
  const viseme = useViseme(speakingWord, wordKey, rate);
  const def = GESTURES[gesture] ?? GESTURES.point;
  const pi = usePoseIndex(def.periodMs, motion && !still);
  const main = (pi === 1 && def.main[1]) || def.main[0];
  const other = def.other ? (pi === 1 && def.other[1]) || def.other[0] : RELAXED;
  const figure = { uid, main, other, eyesClosed, mouth: MOUTH[viseme], animate: motion };
  return (
    <svg
      data-testid="guide-figure"
      viewBox="0 0 240 440"
      width={size}
      height={(size * 440) / 240}
      overflow="visible"
      className={className}
      style={{ transform: hand === 'left' ? 'scaleX(-1)' : 'none', transition: motion ? 'transform 300ms' : undefined, display: 'block' }}
      role="img"
      aria-label={`${avatarId} guide`}
    >
      <g className={motion ? 'guide-breathe' : undefined}>
        {avatarId === 'robot' ? <Robot {...figure} /> : <Human {...figure} female={avatarId === 'female'} />}
      </g>
    </svg>
  );
}
