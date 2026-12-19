import type { ReactNode } from 'react';
import { GuideCharacter } from '../tour/avatars/GuideCharacter';
import { useTourConfig } from '../tour/configStore';
import { useMotionPref } from '../lib/motion';
import { useStudioPreview } from './preview';
import { accentOf, type StudioMode } from './modes';

/** Showroom stage: light beam, illuminated pedestal and the hero avatar. */
export function Stage({ mode, children, heroGesture }: { mode: StudioMode; children?: ReactNode; heroGesture?: string }) {
  const guide = useTourConfig((s) => s.draft.guide);
  const rate = useTourConfig((s) => s.draft.playback.rate);
  const { motionEnabled } = useMotionPref();
  const { word, key, gesture } = useStudioPreview();
  const a = accentOf(mode);
  return (
    <div data-tour="studio-stage" className="studio-stage relative mx-auto h-[calc(100vh-180px)] min-h-[640px] w-[min(1240px,calc(100%-28px))]" style={{ ['--accent' as string]: a.accent }}>
      <div className="stage-beam pointer-events-none absolute left-1/2 top-[-40px] h-[720px] w-[560px] -translate-x-1/2" />
      <div className="absolute bottom-[235px] left-1/2 z-[2] -translate-x-1/2" style={{ filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.55))' }}>
        <GuideCharacter
          avatarId={guide.avatarId}
          gesture={(heroGesture as never) ?? gesture ?? guide.gestureId}
          hand="right"
          speakingWord={word}
          wordKey={key}
          rate={rate}
          motion={motionEnabled}
          size={230}
        />
      </div>
      <div className="pedestal pointer-events-none absolute bottom-[170px] left-1/2 h-[90px] w-[400px] -translate-x-1/2">
        <div className="pedestal-ring" />
        <div className="pedestal-top" />
        <div className="pedestal-side" />
      </div>
      {children}
    </div>
  );
}
