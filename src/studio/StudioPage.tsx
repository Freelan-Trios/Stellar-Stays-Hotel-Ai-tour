import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CommandNav } from './CommandNav';
import { Stage } from './Stage';
import type { StudioMode } from './modes';
import { useTourConfig } from '../tour/configStore';
import { useTourRuntime } from '../tour/runtimeStore';
import { useStudioPreview } from './preview';
import { AvatarsMode } from './modes/AvatarsMode';
import { GesturesMode } from './modes/GesturesMode';
import { VoiceMode } from './modes/VoiceMode';
import { ScriptsMode } from './modes/ScriptsMode';

/** After navigating, start the draft tour once the page's targets are on screen. */
function startWhenReady(route: string, tries = 0) {
  const r = useTourRuntime.getState().start(route, 'draft');
  if (!r.started && r.reason === 'empty' && tries < 20) setTimeout(() => startWhenReady(route, tries + 1), 120);
}

export default function StudioPage() {
  const [mode, setMode] = useState<StudioMode>('avatars');
  const dirty = useTourConfig((s) => s.dirty);
  const navigate = useNavigate();
  const testNav = useRef(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !testNav.current && currentLocation.pathname !== nextLocation.pathname);

  useEffect(() => () => useStudioPreview.getState().stop(), []);

  const testTour = useCallback((route: string) => {
    useStudioPreview.getState().stop();
    if (route === '/settings/tour-studio') { startWhenReady(route); return; }
    testNav.current = true;
    navigate(route);
    setTimeout(() => { testNav.current = false; startWhenReady(route); }, 60);
  }, [navigate]);

  return (
    <div className="pb-10">
      <CommandNav mode={mode} onMode={setMode} onTestTour={testTour} />
      <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${mode}`}>
        {mode === 'scripts' ? (
          <ScriptsMode />
        ) : (
          <Stage mode={mode}>
            {mode === 'avatars' && <AvatarsMode />}
            {mode === 'gestures' && <GesturesMode />}
            {mode === 'voice' && <VoiceMode />}
          </Stage>
        )}
      </div>

      <AnimatePresence>
        {blocker.state === 'blocked' && (
          <motion.div className="fixed inset-0 z-[1500] grid place-items-center bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div role="alertdialog" aria-modal="true" aria-labelledby="unsaved-title" className="glass-strong w-[min(420px,calc(100vw-32px))] rounded-3xl p-6">
              <h2 id="unsaved-title" className="text-xl font-semibold">Unsaved tour changes</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">You changed the guide or scripts without saving. Save them so the live tour uses them?</p>
              <div className="mt-5 flex gap-2">
                <button type="button" className="grad-btn h-10 flex-1 rounded-xl text-sm font-semibold" onClick={() => { useTourConfig.getState().save(); blocker.proceed?.(); }}>Save & leave</button>
                <button type="button" className="h-10 flex-1 rounded-xl border border-rose-400/40 bg-rose-500/10 text-sm font-semibold text-rose-500" onClick={() => { useTourConfig.getState().discardDraft(); blocker.proceed?.(); }}>Discard</button>
                <button type="button" autoFocus className="glass h-10 flex-1 rounded-xl text-sm font-semibold" onClick={() => blocker.reset?.()}>Stay</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
