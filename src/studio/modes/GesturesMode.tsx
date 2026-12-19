import { useState } from 'react';
import { GESTURES } from '../../tour/avatars/gestures';
import { GuideCharacter } from '../../tour/avatars/GuideCharacter';
import { useTourConfig } from '../../tour/configStore';
import { GESTURE_IDS } from '../../tour/types';
import { useStudioPreview } from '../preview';

export function GesturesMode() {
  const guide = useTourConfig((s) => s.draft.guide);
  const editDraft = useTourConfig((s) => s.editDraft);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="glass absolute right-2 top-10 z-[3] w-[330px] rounded-[22px] p-4 max-lg:left-2 max-lg:right-2 max-lg:w-auto">
      <h3 className="text-xs font-semibold uppercase tracking-[.12em] text-[var(--muted)]">Signature gesture</h3>
      <p className="mt-1 text-xs text-[var(--muted)]">Used on every section unless a script overrides it.</p>
      <div className="mt-3 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Gesture">
        {GESTURE_IDS.map((g) => {
          const on = guide.gestureId === g;
          return (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={on}
              onMouseEnter={() => { setHover(g); useStudioPreview.getState().flashGesture(g); }}
              onMouseLeave={() => { setHover(null); useStudioPreview.getState().flashGesture(null); }}
              onClick={() => { editDraft((d) => { d.guide.gestureId = g; }); useStudioPreview.getState().flashGesture(null); }}
              className={`flex flex-col items-center rounded-2xl border p-2 text-xs transition ${on ? 'border-[var(--accent)] shadow-[0_0_0_1px_var(--accent),0_0_18px_color-mix(in_srgb,var(--accent)_35%,transparent)]' : 'border-[var(--glass-b)] bg-[var(--glass)]'}`}
            >
              <div className="h-[86px] overflow-hidden">
                <GuideCharacter avatarId={guide.avatarId} gesture={g} hand="right" speakingWord={null} rate={1} motion={hover === g || on} size={50} />
              </div>
              <b className="mt-1">{GESTURES[g].emoji} {GESTURES[g].label}</b>
              <span className="mt-0.5 text-[10.5px] leading-tight text-[var(--muted)]">{GESTURES[g].description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
