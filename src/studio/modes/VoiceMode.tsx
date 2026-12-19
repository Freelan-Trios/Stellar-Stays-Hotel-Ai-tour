import { useEffect, useState } from 'react';
import { listVoices, voicesForAvatar } from '../../tour/speech';
import { useTourConfig } from '../../tour/configStore';
import { useStudioPreview } from '../preview';
import { PERSONAS } from '../personas';
import { Toggle } from '../Toggle';

type V = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'voiceURI'>;

export function VoiceMode() {
  const guide = useTourConfig((s) => s.draft.guide);
  const editDraft = useTourConfig((s) => s.editDraft);
  const [voices, setVoices] = useState<V[] | null>(null);
  const [all, setAll] = useState(false);
  const preview = useStudioPreview();
  useEffect(() => { let on = true; listVoices().then((v) => on && setVoices(v)); return () => { on = false; }; }, []);

  const shown = voices ? (all ? voicesForAvatar(voices, 'robot') : voicesForAvatar(voices, guide.avatarId)) : [];
  const sample = PERSONAS[guide.avatarId].sample;
  const label = guide.avatarId === 'robot' ? 'any voice (pitched down)' : `${guide.avatarId} voices`;

  return (
    <div className="glass absolute right-2 top-10 z-[3] flex max-h-[calc(100%-260px)] w-[360px] flex-col rounded-[22px] p-4 max-lg:left-2 max-lg:right-2 max-lg:w-auto">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-[.12em] text-[var(--muted)]">Studio voices</h3>
        <label className="flex items-center gap-2 text-xs text-[var(--muted)]">Show all voices <Toggle on={all} onChange={setAll} label="Show all voices" accent="var(--amber)" /></label>
      </div>
      <p className="mt-1 text-xs text-[var(--muted)]">Showing {all ? 'every installed voice' : label} from your browser.</p>
      <div className="mt-3 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-1">
        {voices === null && <div className="text-sm text-[var(--muted)]">Loading voices…</div>}
        {voices !== null && shown.length === 0 && (
          <div className="rounded-2xl border border-[var(--glass-b)] p-3 text-sm">
            Using your browser&apos;s default voice — no matching voices were found.
            <button type="button" className="mt-2 block text-[var(--amber)]" onClick={() => preview.speak(sample, { avatarId: guide.avatarId })}>▶ Preview default</button>
          </div>
        )}
        {shown.map((v) => {
          const on = guide.voiceURI === v.voiceURI;
          return (
            <div key={v.voiceURI} className={`flex items-center gap-2 rounded-2xl border px-3 py-2 ${on ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]' : 'border-[var(--glass-b)] bg-[var(--glass)]'}`}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{v.name}</div>
                <div className="text-[11px] text-[var(--muted)]">{v.lang}</div>
              </div>
              <button type="button" aria-label={`Preview ${v.name}`} onClick={() => preview.speak(sample, { voiceURI: v.voiceURI, avatarId: guide.avatarId })} className="grid h-8 w-8 place-items-center rounded-full border border-[var(--glass-b)] text-xs">▶</button>
              <button
                type="button"
                aria-label={on ? `${v.name} selected` : `Select ${v.name}`}
                onClick={() => editDraft((d) => { d.guide.voiceURI = v.voiceURI; })}
                className={`h-8 rounded-full px-3 text-xs font-semibold ${on ? 'bg-[var(--accent)] text-black' : 'border border-[var(--glass-b)]'}`}
              >
                {on ? '✓ Selected' : 'Select'}
              </button>
            </div>
          );
        })}
      </div>
      {guide.voiceURI && (
        <button type="button" onClick={() => editDraft((d) => { d.guide.voiceURI = undefined; })} className="mt-2 self-start text-xs text-[var(--muted)] underline">Use browser default</button>
      )}
    </div>
  );
}
