import { useEffect, useState, type ChangeEvent } from 'react';
import { useTourConfig } from '../../tour/configStore';
import { defaultConfig } from '../../tour/defaultConfig';
import { exportConfig } from '../../tour/configIO';
import { listVoices } from '../../tour/speech';
import { GESTURES } from '../../tour/avatars/gestures';
import { GESTURE_IDS, PAGE_LABELS, type GestureId, type Step } from '../../tour/types';
import { toast } from '../../lib/toast';
import { useStudioPreview } from '../preview';
import { Toggle } from '../Toggle';
import { cueWarnings, describeCue, downloadJson, estimateSeconds } from '../scriptsUtil';

const input = 'mt-1.5 w-full rounded-xl border border-[var(--glass-b)] bg-[var(--glass)] px-3.5 py-2.5 text-sm outline-none transition focus:border-[var(--emerald)]';
const small = 'h-9 rounded-xl border border-[var(--glass-b)] bg-[var(--glass)] px-3 text-xs font-semibold transition hover:border-[var(--emerald)]';

export function ScriptsMode() {
  const { draft, dirty, editDraft, save, resetPage, importText, moveStep } = useTourConfig();
  const routes = Object.keys(draft.pages);
  const [route, setRoute] = useState(routes[0]);
  const page = draft.pages[route];
  const [stepId, setStepId] = useState(page?.steps[0]?.id);
  const step = page?.steps.find((s) => s.id === stepId) ?? page?.steps[0];
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const preview = useStudioPreview();
  useEffect(() => { let on = true; listVoices().then((v) => on && setVoices(v)); return () => { on = false; }; }, []);

  const label = (r: string) => PAGE_LABELS[r] ?? r;
  const editStep = (fn: (s: Step) => void) => editDraft((d) => { const s = d.pages[route].steps.find((x) => x.id === step?.id); if (s) fn(s); });
  const selectPage = (r: string) => { setRoute(r); setStepId(draft.pages[r].steps[0]?.id); };

  async function onImport(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const text = typeof f.text === 'function' ? await f.text() : await new Response(f).text();
    const r = importText(text);
    if (!r.ok) { setImportError(r.error ?? 'Import failed'); toast(`Import failed: ${r.error}`, 'error'); return; }
    setImportError(null);
    toast('Tour configuration imported — review and Save to go live', 'success');
  }

  const warnings = step ? cueWarnings(step) : [];
  const rate = draft.playback.rate;

  return (
    <div className="mx-auto mt-5 w-[min(1240px,calc(100%-28px))]">
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        {/* pages + sections */}
        <div className="glass rounded-3xl p-3">
          <div className="flex items-center justify-between px-2 pb-2 pt-1">
            <h2 className="text-xs font-semibold uppercase tracking-[.12em] text-[var(--muted)]">Pages & sections</h2>
            <span className="flex gap-3 text-[10px] text-[var(--muted)]"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--cyan)]" />pop-up panel</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--emerald)]" />tour on</span></span>
          </div>
          <ul className="space-y-1.5">
            {routes.map((r) => {
              const p = draft.pages[r];
              const on = r === route;
              return (
                <li key={r} className={`rounded-2xl border ${on ? 'border-emerald-400/50 bg-emerald-400/[.07]' : 'border-transparent'}`}>
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    <button type="button" aria-label={label(r)} aria-expanded={on} onClick={() => selectPage(r)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                      <span className="text-[var(--muted)]">{on ? '▾' : '▸'}</span>
                      <span className="truncate font-semibold">{label(r)}</span>
                      <span className="font-mono text-[10px] text-[var(--muted)]">{r}</span>
                    </button>
                    <span title="Show pop-up panel" className="flex items-center gap-1 text-[10px] text-[var(--muted)]">
                      panel <Toggle on={p.showPanel} onChange={(v) => editDraft((d) => { d.pages[r].showPanel = v; })} label={`Show panel on ${label(r)}`} />
                    </span>
                    <Toggle on={p.enabled} onChange={(v) => editDraft((d) => { d.pages[r].enabled = v; })} label={`Enable tour on ${label(r)}`} />
                  </div>
                  {on && (
                    <ol className="space-y-1 px-2 pb-2">
                      {p.steps.map((s, i) => (
                        <li key={s.id} className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 ${s.id === step?.id ? 'bg-[var(--glass)] ring-1 ring-emerald-400/40' : ''} ${s.enabled ? '' : 'opacity-55'}`}>
                          <button type="button" aria-label={`Edit ${s.title}`} onClick={() => setStepId(s.id)} className="min-w-0 flex-1 truncate text-left text-sm">
                            <span className="mr-1.5 text-[10px] text-[var(--muted)]">{i + 1}</span>{s.title}
                            {cueWarnings(s).length > 0 && <span className="ml-1 text-amber-500" title="Some actions lost their trigger word">⚠</span>}
                          </button>
                          <button type="button" aria-label={`Move ${s.title} up`} disabled={i === 0} onClick={() => moveStep(r, i, i - 1)} className="h-6 w-6 rounded-md text-xs text-[var(--muted)] hover:bg-[var(--glass)] disabled:opacity-30">▲</button>
                          <button type="button" aria-label={`Move ${s.title} down`} disabled={i === p.steps.length - 1} onClick={() => moveStep(r, i, i + 1)} className="h-6 w-6 rounded-md text-xs text-[var(--muted)] hover:bg-[var(--glass)] disabled:opacity-30">▼</button>
                          <Toggle on={s.showPanel !== false} onChange={(v) => editDraft((d) => { d.pages[r].steps[i].showPanel = v; })} label={`Show panel for ${s.title}`} accent="var(--cyan)" />
                          <Toggle on={s.enabled} onChange={(v) => editDraft((d) => { d.pages[r].steps[i].enabled = v; })} label={`Enable section ${s.title}`} />
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* section editor */}
        <div className="glass rounded-3xl p-5">
          {step ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--emerald)]">{label(route)} · section</div>
                  <div className="mt-0.5 font-mono text-xs text-[var(--muted)]">data-tour=&quot;{step.target}&quot;</div>
                </div>
                <button
                  type="button"
                  onClick={() => (preview.speaking ? preview.stop() : preview.speak(step.script, { voiceURI: step.voiceURI ?? draft.guide.voiceURI, avatarId: draft.guide.avatarId, rate }))}
                  className="grad-btn h-10 rounded-xl px-4 text-sm font-semibold"
                >
                  {preview.speaking ? '■ Stop preview' : '▶ Preview audio'}
                </button>
              </div>
              <label className="mt-4 block text-xs font-medium text-[var(--muted)]">Title
                <input aria-label="Title" value={step.title} onChange={(e) => editStep((s) => { s.title = e.target.value; })} className={input} />
              </label>
              <label className="mt-3 block text-xs font-medium text-[var(--muted)]">Script (spoken)
                <textarea aria-label="Script" rows={4} value={step.script} onChange={(e) => editStep((s) => { s.script = e.target.value; })} className={`${input} resize-y leading-relaxed`} />
              </label>
              <div className="mt-1 flex justify-between text-[11px] text-[var(--muted)]">
                <span>Write it the way a person would say it. Never “Step 1…”.</span>
                <span>{step.script.length} chars · ≈ {estimateSeconds(step.script, rate)} s</span>
              </div>
              <label className="mt-3 block text-xs font-medium text-[var(--muted)]">Tip (shown, not spoken)
                <input aria-label="Tip" value={step.tip ?? ''} onChange={(e) => editStep((s) => { s.tip = e.target.value || undefined; })} className={input} placeholder="Optional" />
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-[var(--muted)]">Gesture override
                  <select aria-label="Gesture override" value={step.gesture ?? ''} onChange={(e) => editStep((s) => { s.gesture = (e.target.value || undefined) as GestureId | undefined; })} className={input}>
                    <option value="">— guide default ({GESTURES[draft.guide.gestureId].label}) —</option>
                    {GESTURE_IDS.map((g) => <option key={g} value={g}>{GESTURES[g].emoji} {GESTURES[g].label}</option>)}
                  </select>
                </label>
                <label className="block text-xs font-medium text-[var(--muted)]">Voice override
                  <select aria-label="Voice override" value={step.voiceURI ?? ''} onChange={(e) => editStep((s) => { s.voiceURI = e.target.value || undefined; })} className={input}>
                    <option value="">— guide voice —</option>
                    {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4">
                <div className="text-xs font-medium text-[var(--muted)]">Live demo actions (synced to the narration)</div>
                {step.actions?.length ? (
                  <ul className="mt-1.5 space-y-1">
                    {step.actions.map((c, i) => (
                      <li key={i} className="flex items-center gap-2 rounded-lg bg-[var(--glass)] px-3 py-1.5 font-mono text-[11.5px]">
                        <span className="truncate">{describeCue(c)}</span>
                        {warnings.includes(i) && <span className="ml-auto shrink-0 rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 font-sans text-[10.5px] text-amber-600 dark:text-amber-300">⚠ will fire at end of narration</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-1.5 text-xs text-[var(--muted)]">No actions — the guide just points and talks.</div>
                )}
              </div>
            </>
          ) : (
            <div className="text-[var(--muted)]">This page has no sections.</div>
          )}
        </div>
      </div>

      <div className="glass mt-4 flex flex-wrap items-center gap-2 rounded-2xl px-4 py-3">
        {dirty ? <span className="mr-auto text-sm text-amber-500">● Unsaved changes</span> : <span className="mr-auto text-sm text-[var(--muted)]">All changes saved — the live tour is up to date</span>}
        {importError && <span role="alert" className="text-xs text-rose-500">Import failed: {importError}</span>}
        <button type="button" className={small} onClick={() => { resetPage(route); toast(`${label(route)} scripts reset to defaults (unsaved)`); }} disabled={!defaultConfig.pages[route]}>Reset page</button>
        <label className={`${small} grid cursor-pointer place-items-center`}>
          Import JSON
          <input type="file" accept="application/json,.json" className="sr-only" onChange={onImport} />
        </label>
        <button type="button" className={small} onClick={() => downloadJson('stellar-tour-config.json', exportConfig(draft))}>Export JSON</button>
        <button type="button" className="h-9 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-black" onClick={() => { save(); toast('Saved — the live tour updates immediately', 'success'); }}>Save changes</button>
      </div>
    </div>
  );
}
