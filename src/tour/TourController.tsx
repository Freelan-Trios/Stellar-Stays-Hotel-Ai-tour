import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { configFor, targetSelector, useTourRuntime } from './runtimeStore';
import { useTourConfig } from './configStore';
import { computePlacement, type Rect } from './placement';
import { createNarration, type Narration } from './cueScheduler';
import { pitchFor, webSpeechEngine } from './speech';
import { executeCue, UndoStack } from './actions';
import { waitForSettle } from './settle';
import { scrollToElement } from '../lib/lenis';
import { useMotionPref } from '../lib/motion';
import { useSceneControl } from '../three/sceneControl';
import { GuideCharacter } from './avatars/GuideCharacter';
import { Spotlight } from './Spotlight';
import { GuidePanel } from './GuidePanel';
import { MiniHud } from './MiniHud';
import { PAGE_LABELS } from './types';

export const AUTO_ADVANCE_DELAY_MS = 900;
const GUIDE_W = 210;
const GUIDE_H = (GUIDE_W * 440) / 240;
const engine = webSpeechEngine();

function wordAt(text: string, ci: number): string | null {
  const m = /[\p{L}\p{N}'’]+/u.exec(text.slice(Math.max(0, Math.floor(ci))));
  return m ? m[0] : null;
}

const toRect = (r: DOMRect): Rect => ({ x: r.left, y: r.top, width: r.width, height: r.height });
const sameRect = (a: Rect | null, b: Rect) =>
  !!a && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

export function TourController() {
  const { pathname } = useLocation();
  const rt = useTourRuntime();
  const config = useTourConfig((s) => (rt.source === 'draft' ? s.draft : s.saved));
  const setPlayback = useTourConfig((s) => s.setPlayback);
  const { motionEnabled } = useMotionPref();

  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [spokenChar, setSpokenChar] = useState(0);
  const [done, setDone] = useState(false);
  const [box, setBox] = useState({ width: 440, height: 260 });
  const [viewport, setViewport] = useState({ width: window.innerWidth, height: window.innerHeight });

  const narration = useRef<Narration | null>(null);
  const undo = useRef(new UndoStack());
  const advanceTimer = useRef<ReturnType<typeof setTimeout>>();
  const targetEl = useRef<Element | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const step = rt.active ? rt.steps[rt.index] : undefined;
  const page = rt.route ? config.pages[rt.route] : undefined;
  const panelAllowed = !!page?.showPanel && step?.showPanel !== false;
  const panelVisible = panelAllowed && config.playback.panelVisible;

  // Stop hook: cancel speech, undo every demo action, release 3D canvases.
  useEffect(() => useTourRuntime.getState().registerStopHook(() => {
    narration.current?.cancel();
    narration.current = null;
    clearTimeout(advanceTimer.current);
    undo.current.undoAll();
    targetEl.current = null;
    useSceneControl.getState().setTourActive(false);
  }), []);

  // Leaving the page ends its tour.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      const s = useTourRuntime.getState();
      if (s.active && s.route !== pathname) s.stop();
    }
  }, [pathname]);

  useEffect(() => { useSceneControl.getState().setTourActive(rt.active); }, [rt.active]);

  // Run the current step: scroll → settle → narrate (actions fire on cue) → auto-advance.
  useEffect(() => {
    if (!rt.active || !step) return;
    let stale = false;
    const runId = rt.runId;
    const isCurrent = () => !stale && useTourRuntime.getState().runId === runId;
    narration.current?.cancel();
    clearTimeout(advanceTimer.current);
    setDone(false);
    setSpokenChar(0);

    (async () => {
      const el = document.querySelector(targetSelector(step.target));
      if (!el) { useTourRuntime.getState().next(); return; }
      targetEl.current = el;
      await scrollToElement(el);
      if (!isCurrent()) return;
      const rect = await waitForSettle(el);
      if (!isCurrent()) return;
      setTargetRect(toRect(rect));

      const cfg = configFor(useTourRuntime.getState().source);
      const pb = cfg.playback;
      let queue: Promise<void> = Promise.resolve();
      const ctx = {
        doc: document,
        undo: undo.current,
        scrollTo: (e: Element) => scrollToElement(e),
        setRoomYaw: (r: number) => useSceneControl.getState().setRoomYaw(r),
      };
      const n = createNarration({
        text: step.script,
        cues: step.actions ?? [],
        rate: pb.rate,
        pitch: pitchFor(cfg.guide.avatarId),
        voiceURI: step.voiceURI ?? cfg.guide.voiceURI,
        voiceOn: pb.voiceOn,
        engine,
        onCue: (cue) => { queue = queue.then(() => (isCurrent() ? executeCue(cue, ctx) : undefined)).catch(() => {}); },
        onWord: (ci) => {
          if (!isCurrent()) return;
          setSpokenChar(ci);
          const w = wordAt(step.script, ci);
          if (w !== useTourRuntime.getState().speakingWord || ci === 0) useTourRuntime.getState().setSpeakingWord(w);
        },
        onDone: () => {
          queue.then(() => {
            if (!isCurrent()) return;
            useTourRuntime.getState().setSpeakingWord(null);
            setSpokenChar(step.script.length);
            setDone(true);
          });
        },
      });
      narration.current = n;
      if (useTourRuntime.getState().paused) n.pause();
      n.start();
    })();

    return () => { stale = true; };
    // runId changes on every step change / restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rt.active, rt.runId]);

  // Auto-advance once narration and its actions are finished.
  useEffect(() => {
    if (!done || !rt.active || rt.paused || !config.playback.autoAdvance) return;
    advanceTimer.current = setTimeout(() => useTourRuntime.getState().next(), AUTO_ADVANCE_DELAY_MS);
    return () => clearTimeout(advanceTimer.current);
  }, [done, rt.active, rt.paused, config.playback.autoAdvance]);

  // Pause / resume narration.
  useEffect(() => {
    if (!narration.current) return;
    if (rt.paused) narration.current.pause(); else narration.current.resume();
  }, [rt.paused]);

  // Track the target every frame (scroll, resize, drawers opening, layout animations).
  useEffect(() => {
    if (!rt.active) { setTargetRect(null); return; }
    let id = 0;
    const loop = () => {
      const el = targetEl.current;
      if (el && el.isConnected) {
        const r = toRect(el.getBoundingClientRect());
        setTargetRect((prev) => (sameRect(prev, r) ? prev : r));
      }
      if (window.innerWidth !== viewport.width || window.innerHeight !== viewport.height) setViewport({ width: window.innerWidth, height: window.innerHeight });
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [rt.active, viewport.width, viewport.height]);

  // Measure panel / HUD so placement keeps it clear of the target.
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox((b) => (Math.abs(b.width - r.width) < 1 && Math.abs(b.height - r.height) < 1 ? b : { width: r.width, height: r.height }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rt.active, panelVisible, rt.index]);

  // Keyboard controls.
  useEffect(() => {
    if (!rt.active) return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    const onKey = (e: KeyboardEvent) => {
      const s = useTourRuntime.getState();
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') { e.preventDefault(); s.stop(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); s.next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); s.prev(); }
      else if (e.key === ' ') {
        // Buttons inside the tour handle Space themselves; anywhere else (e.g. the focused Help button) it pauses.
        const inOverlay = !!(e.target as HTMLElement | null)?.closest?.('[data-tour-overlay]');
        if (inOverlay && tag === 'BUTTON') return;
        e.preventDefault();
        if (s.paused) s.resume(); else s.pause();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [rt.active]);

  const placement = useMemo(() => {
    if (!targetRect) return null;
    return computePlacement({ target: targetRect, viewport, guide: { width: GUIDE_W, height: GUIDE_H }, panel: box });
  }, [targetRect, viewport, box]);

  if (!rt.active || !step) return null;

  const spring = motionEnabled ? { type: 'spring' as const, stiffness: 140, damping: 22 } : { duration: 0 };
  const pb = config.playback;
  const kicker = `${PAGE_LABELS[rt.route ?? ''] ?? 'Tour'} · ${rt.index + 1} of ${rt.steps.length}`;
  const restartWith = (p: Partial<typeof pb>) => { setPlayback(p); useTourRuntime.getState().restartStep(); };

  return createPortal(
    <div className="fixed inset-0 z-[1000]" data-tour-overlay>
      <div className="tour-blocker" onClick={(e) => e.stopPropagation()} />
      <Spotlight rect={targetRect} motionOn={motionEnabled} />
      <div className="sr-only" aria-live="polite">{`${step.title}. ${step.script}`}</div>
      {placement && (
        <>
          <motion.div
            className="pointer-events-none absolute left-0 top-0 z-[2] origin-top-left"
            initial={false}
            animate={{ x: placement.guide.x, y: placement.guide.y, scale: placement.scale }}
            transition={spring}
            style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.45))' }}
          >
            <GuideCharacter
              avatarId={config.guide.avatarId}
              gesture={step.gesture ?? config.guide.gestureId}
              hand={placement.hand}
              speakingWord={rt.paused ? null : rt.speakingWord}
              wordKey={rt.wordKey}
              rate={pb.rate}
              motion={motionEnabled}
              size={GUIDE_W}
            />
            <div className="glass-strong absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold">
              {config.guide.name}
            </div>
          </motion.div>
          <motion.div
            className="absolute left-0 top-0 z-[3]"
            initial={false}
            animate={{ x: placement.panel.x, y: placement.panel.y }}
            transition={spring}
          >
            {panelVisible ? (
              <GuidePanel
                ref={boxRef}
                kicker={kicker}
                title={step.title}
                script={step.script}
                spokenChar={spokenChar}
                tip={step.tip}
                index={rt.index}
                count={rt.steps.length}
                paused={rt.paused}
                done={done}
                playback={pb}
                canHide
                onPrev={() => useTourRuntime.getState().prev()}
                onNext={() => useTourRuntime.getState().next()}
                onTogglePause={() => (rt.paused ? rt.resume() : rt.pause())}
                onToggleVoice={() => restartWith({ voiceOn: !pb.voiceOn })}
                onRate={(r) => restartWith({ rate: r })}
                onToggleAuto={() => setPlayback({ autoAdvance: !pb.autoAdvance })}
                onHide={() => setPlayback({ panelVisible: false })}
                onClose={() => rt.stop()}
              />
            ) : (
              <MiniHud
                ref={boxRef}
                name={config.guide.name}
                avatarId={config.guide.avatarId}
                speaking={!!rt.speakingWord}
                index={rt.index}
                count={rt.steps.length}
                paused={rt.paused}
                canShow={panelAllowed}
                onTogglePause={() => (rt.paused ? rt.resume() : rt.pause())}
                onNext={() => useTourRuntime.getState().next()}
                onShow={() => setPlayback({ panelVisible: true })}
                onClose={() => rt.stop()}
              />
            )}
          </motion.div>
        </>
      )}
    </div>,
    document.body,
  );
}
