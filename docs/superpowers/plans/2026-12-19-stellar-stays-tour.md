# Stellar Stays Interactive Tour & Tour Studio — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A client-side demo site (Stellar Stays, a fictional orbital hotel) with a narrated, avatar-led, current-page Help tour whose live UI actions are strictly synced to speech, plus a game-showroom Tour Configuration Studio that edits the tour live.

**Architecture:** One Vite React app. Pure logic modules under `src/tour/` (config, placement, cue scheduling, actions) are unit-tested and framework-free; React components render the spotlight/guide/panel and the Studio. Zustand stores hold theme, tour config (saved + draft, persisted), tour session, and 3D scene control. 3D scenes are lazy R3F canvases.

**Tech Stack:** Vite 6, React 18, TypeScript strict, React Router 6 (data router), Tailwind CSS 3, Framer Motion 11, Zustand 4 (+persist), three + @react-three/fiber 8 + @react-three/drei 9 + @react-three/postprocessing 2, gsap 3 (ScrollTrigger), lenis 1, @fontsource/space-grotesk + @fontsource/inter, Vitest + jsdom + @testing-library/react.

**Spec:** `docs/superpowers/specs/2026-12-19-stellar-stays-tour-design.md` (read it; this plan argues from it). Visual reference: `.superpowers/brainstorm/99143-1797672161/content/stellar-mockups.html` (approved mockups: Rooms tour, mini-HUD, Studio, Home).

## Global Constraints

- Fully client-side; `npm install && npm run dev` works with no keys or backend.
- Voice = browser Web Speech API only. Chrome/Edge fully supported; Safari/Firefox must not crash (estimated-timing fallback).
- **No demo action may fire before speech `onstart`** (or before the silent timeline starts when voice is off).
- Guide and panel never intersect the target rect inflated by 16px.
- Scripts are natural second person, 1–3 sentences, never "Step N".
- All names/brands fictional. Default guides: Nova (robot), Aria (female), Leo (male).
- Theme: single source, `data-theme="dark"|"light"` on `<html>`; Studio has no own theme toggle.
- Respect `prefers-reduced-motion` and the Studio Motion toggle (`motionEnabled=false` disables non-essential animation in tour and Studio).
- Constants: `BOUNDARY_GRACE_MS = 600`, `CHARS_PER_SEC = 14` (scaled by rate), `AUTO_ADVANCE_DELAY_MS = 900`, `TYPE_CHAR_MS = 35`, `TARGET_MARGIN = 16`, rate range `0.75–1.5`, robot pitch `0.8`.
- Persist key `stellar-tour-config`; `CONFIG_VERSION = 1`.
- Mode accent colors: Avatars `#8b5cf6`, Gestures `#22d3ee`, Voice `#f59e0b`, Scripts `#10b981`.
- Never use `window.alert/confirm/prompt`.

## Review Focus

1. **Target not in DOM / hidden behind closed drawer** — step must be skipped (or the preceding cue opens it) without the tour freezing. Pinned by `resolvePlayableSteps` tests (Task 7) and `waitForSettle` timeout test (Task 5).
2. **User navigates or clicks Help again mid-tour** — the running narration is cancelled and all demo actions undone before anything else runs. Pinned by the runtime store test "stop undoes and cancels" (Task 7).
3. **Voices load asynchronously / list is empty** (Chrome returns `[]` until `voiceschanged`) — Voice mode and narration must still work with the default voice. Pinned by `listVoices` test (Task 4).
4. **Malformed or wrong-version JSON import** — shows an error and leaves the config unchanged. Pinned by `parseImport` tests (Task 2).
5. **Window resize / scroll during a step** — guide and panel re-place without covering the target. Pinned by placement clamp tests (Task 3) and the resize listener in Task 7.

---

## File Structure

```
package.json  vite.config.ts  tsconfig.json  tailwind.config.ts  postcss.config.js  index.html  .gitignore
src/
  main.tsx                     router (createBrowserRouter) + providers
  App.tsx                      shell layout: <Navbar/>, <Outlet/>, <TourController/>, <Toasts/>
  styles/globals.css           tokens per theme, glass utilities, spotlight/hud classes
  lib/theme.ts                 useTheme store
  lib/motion.ts                useMotionPref (reduced-motion ∧ studio Motion toggle)
  lib/lenis.ts                 Lenis singleton + scrollToElement
  lib/toast.ts                 tiny toast store
  components/Navbar.tsx  GlassCard.tsx  Drawer.tsx  Toasts.tsx
  data/rooms.ts  bookings.ts  dashboard.ts
  pages/Home.tsx  Dashboard.tsx  Rooms.tsx  Bookings.tsx  rooms/filterRooms.ts
  three/sceneControl.ts  StationScene.tsx  OrbitGlobe.tsx  RoomPreview.tsx  LazyCanvas.tsx
  tour/
    types.ts  defaultConfig.ts  configIO.ts  configStore.ts
    placement.ts  cueScheduler.ts  speech.ts  actions.ts  settle.ts
    runtimeStore.ts  TourController.tsx  Spotlight.tsx  GuidePanel.tsx  MiniHud.tsx
    avatars/GuideCharacter.tsx  Robot.tsx  Human.tsx  visemes.ts  blink.ts  gestures.ts
  studio/
    StudioPage.tsx  CommandNav.tsx  ModeSwitcher.tsx  NamePlate.tsx  PlaybackPopover.tsx
    modes/AvatarsMode.tsx  RotaryDial.tsx  GesturesMode.tsx  VoiceMode.tsx  ScriptsMode.tsx
    scriptsUtil.ts
Tests are colocated: `*.test.ts(x)` next to the module.
```

`data-tour` targets (shared contract between pages and `defaultConfig.ts`):

| Route | targets |
|---|---|
| `/` | `hero`, `featured-suites`, `amenities`, `cta-book` |
| `/dashboard` | `kpi-occupancy`, `kpi-arrivals`, `orbit-tracker`, `revenue-chart`, `docking-schedule`, `activity-feed` |
| `/rooms` | `search`, `filter-chips`, `sort`, `room-grid`, `room-drawer` |
| `/bookings` | `bookings-table`, `new-booking-btn`, `booking-form`, `summary-panel` |
| `/settings/tour-studio` | `studio-modes`, `studio-stage`, `studio-guide-name`, `studio-playback`, `studio-test-tour` |

Action selectors (also shared): chip `[data-chip="<slug>"]` (slugs `all, ring-a, ring-b, observatory, zero-g, family`), room card `[data-room-id="<id>"]`, drawer close `[data-tour-close="room-drawer"]`, search input `[data-tour-input="room-search"]`, booking open button `[data-tour="new-booking-btn"]`, form fields `[name="guestName"|"email"|"launchDate"|"roomId"|"requests"]`, KPI tile `[data-tour="kpi-occupancy"]`, chart bar `[data-bar="<month>"]`.

---

### Task 1: Scaffold, theme, shell and routes

**Files:**
- Create: project config files above, `src/main.tsx`, `src/App.tsx`, `src/styles/globals.css`, `src/lib/theme.ts`, `src/lib/motion.ts`, `src/lib/toast.ts`, `src/components/Navbar.tsx`, `src/components/Toasts.tsx`, `src/components/GlassCard.tsx`, placeholder pages
- Test: `src/lib/theme.test.ts`

**Interfaces:**
- Produces: `useTheme(): { theme: 'dark'|'light'; toggle(): void }` (persisted key `stellar-theme`, writes `document.documentElement.dataset.theme`); `useMotionPref(): { motionEnabled: boolean; setStudioMotion(on: boolean): void }`; `toast(msg: string): void`; `GlassCard` (`className`, children; applies `.glass`); Navbar renders `<button data-tour-help>Help</button>` calling `useTourRuntime.getState().toggleForRoute(pathname)` (wired in Task 7; until then a no-op import-safe stub).
- Routes: `/`, `/dashboard`, `/rooms`, `/bookings`, `/settings` → redirect `/settings/tour-studio`.

- [ ] **Step 1:** `git init`; create Vite React-TS project in place; install all stack deps; add `.gitignore` with `node_modules`, `dist`, `.superpowers/`. Configure Vitest (`environment: 'jsdom'`, `globals: true`, setup file importing `@testing-library/jest-dom`). Add scripts `dev`, `build`, `test`.
- [ ] **Step 2: Write failing test**

```ts
// src/lib/theme.test.ts
it('toggles theme and applies data-theme to <html>', () => {
  useTheme.getState().toggle();
  const t = useTheme.getState().theme;
  expect(document.documentElement.dataset.theme).toBe(t);
  useTheme.getState().toggle();
  expect(useTheme.getState().theme).not.toBe(t);
  expect(document.documentElement.dataset.theme).toBe(useTheme.getState().theme);
});
it('defaults to dark', () => { localStorage.clear(); /* fresh import */ expect(['dark']).toContain(freshThemeStore().getState().theme); });
```
(export a `createThemeStore()` factory so `freshThemeStore` = `createThemeStore()`.)

- [ ] **Step 3:** Run `npx vitest run src/lib/theme.test.ts` → FAIL.
- [ ] **Step 4:** Implement theme store, motion pref, toast store; `globals.css` with the token sets and `.glass` from the mockup (copy values from the mockup `:root` / `[data-theme=light]`); Navbar per mockup (logo, links with active state, theme icon button, gradient Help button). Fonts via `@fontsource`.
- [ ] **Step 5:** `npx vitest run` → PASS; `npm run build` → succeeds; `npm run dev` shows navbar on all five routes and theme toggles.
- [ ] **Step 6:** Commit `feat: scaffold app shell, theme and routes`.

---

### Task 2: Tour config model, IO and store

**Files:**
- Create: `src/tour/types.ts`, `src/tour/defaultConfig.ts` (skeleton: all five routes, each with its targets from the table, placeholder one-sentence scripts; real copy + cues in Task 14), `src/tour/configIO.ts`, `src/tour/configStore.ts`
- Test: `src/tour/configIO.test.ts`, `src/tour/configStore.test.ts`

**Interfaces:**
- Produces (`types.ts`, verbatim from spec §7.1):
```ts
export type AvatarId = 'robot' | 'male' | 'female';
export type GestureId = 'point' | 'present' | 'wave' | 'thumbsUp' | 'explain';
export type CueAction = 'scroll'|'hover'|'unhover'|'click'|'type'|'clear'|'select'|'openDrawer'|'closeDrawer'|'rotate3d';
export interface Cue { at: { word: string } | { fraction: number }; do: CueAction; selector?: string; value?: string }
export interface Step { id: string; target: string; enabled: boolean; showPanel?: boolean; title: string; script: string; tip?: string; gesture?: GestureId; voiceURI?: string; actions?: Cue[] }
export interface PageTour { enabled: boolean; showPanel: boolean; steps: Step[] }
export interface Playback { panelVisible: boolean; voiceOn: boolean; autoAdvance: boolean; rate: number }
export interface GuideSettings { name: string; avatarId: AvatarId; gestureId: GestureId; voiceURI?: string }
export interface TourConfig { version: 1; guide: GuideSettings; playback: Playback; pages: Record<string, PageTour> }
export const CONFIG_VERSION = 1;
```
- `configIO.ts`: `validateConfig(x: unknown): { ok: true; config: TourConfig } | { ok: false; error: string }`; `exportConfig(c: TourConfig): string` (pretty JSON); `parseImport(text: string)` → same result type as `validateConfig`; `migrate(stored: unknown, defaults: TourConfig): { config: TourConfig; replaced: boolean }` (version ≠ 1 or invalid → defaults, `replaced: true`; else per-page merge: default pages missing from stored are added).
- `configStore.ts`: `useTourConfig` with `{ saved: TourConfig; draft: TourConfig; dirty: boolean; editDraft(fn: (d: TourConfig) => void): void /* immer-style via structuredClone */; save(): void; discardDraft(): void; resetToDefaults(): void; resetPage(route: string): void; importText(text: string): { ok: boolean; error?: string }; setPlayback(p: Partial<Playback>): void /* writes saved AND draft, does not set dirty */; moveStep(route: string, from: number, to: number): void }`. Persist only `saved` under `stellar-tour-config`; on rehydrate run `migrate`; if `replaced` and old data existed, `toast('Tour settings were reset to the new defaults')` and stash old JSON at `stellar-tour-config-backup`.

- [ ] **Step 1: Write failing tests**

```ts
// configIO.test.ts
it('rejects non-JSON', () => expect(parseImport('{nope').ok).toBe(false));
it('rejects wrong version', () => expect(parseImport(JSON.stringify({ ...defaultConfig, version: 2 })).ok).toBe(false));
it('rejects step without target', () => {
  const bad = structuredClone(defaultConfig); (bad.pages['/rooms'].steps[0] as any).target = undefined;
  expect(validateConfig(bad).ok).toBe(false);
});
it('round-trips export → import', () => {
  const r = parseImport(exportConfig(defaultConfig)); expect(r.ok && r.config).toEqual(defaultConfig);
});
it('migrate replaces on version mismatch and merges missing pages', () => {
  expect(migrate({ version: 0 }, defaultConfig).replaced).toBe(true);
  const partial = structuredClone(defaultConfig); delete partial.pages['/bookings'];
  const m = migrate(partial, defaultConfig); expect(m.replaced).toBe(false); expect(m.config.pages['/bookings']).toBeDefined();
});
// configStore.test.ts
it('editDraft sets dirty without touching saved; save commits', () => {
  const s = useTourConfig.getState(); s.editDraft(d => { d.guide.name = 'Zed'; });
  expect(useTourConfig.getState().dirty).toBe(true); expect(useTourConfig.getState().saved.guide.name).not.toBe('Zed');
  useTourConfig.getState().save(); expect(useTourConfig.getState().saved.guide.name).toBe('Zed'); expect(useTourConfig.getState().dirty).toBe(false);
});
it('failed import leaves config unchanged', () => {
  const before = useTourConfig.getState().draft; expect(useTourConfig.getState().importText('garbage').ok).toBe(false);
  expect(useTourConfig.getState().draft).toBe(before);
});
it('setPlayback updates saved and draft without dirty', () => {
  useTourConfig.getState().setPlayback({ panelVisible: false });
  const s = useTourConfig.getState(); expect(s.saved.playback.panelVisible).toBe(false); expect(s.draft.playback.panelVisible).toBe(false); expect(s.dirty).toBe(false);
});
it('moveStep reorders within a page', () => { /* move index 0→1 on /rooms, assert ids swapped in draft */ });
```
- [ ] **Step 2:** Run `npx vitest run src/tour` → FAIL.
- [ ] **Step 3:** Implement. `validateConfig` checks shape by hand (no schema lib): version === 1, guide fields, playback numbers (rate clamped 0.75–1.5 is a validation error if outside), every step has string `id`,`target`,`title`,`script`, cues have valid `do` and exactly one of `word`/`fraction` (fraction in [0,1]).
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5:** Commit `feat: tour config model, import/export and store`.

---

### Task 3: Placement engine

**Files:** Create `src/tour/placement.ts`; Test `src/tour/placement.test.ts`

**Interfaces:**
- Produces:
```ts
export interface Rect { x: number; y: number; width: number; height: number }
export interface PlacementInput { target: Rect; viewport: { width: number; height: number }; guide: { width: number; height: number }; panel: { width: number; height: number }; margin?: number /* default 16 */ }
export interface Placement { side: 'left'|'right'|'top'|'bottom'; guide: Rect; panel: Rect; hand: 'left'|'right' }
export function computePlacement(i: PlacementInput): Placement
export function intersects(a: Rect, b: Rect): boolean
export function inflate(r: Rect, by: number): Rect
```
- Rules: free space left = `target.x`, right = `vw - (x+w)`. If the larger of these ≥ `guide.width + margin`, side = that one; else side = top/bottom with more space. Hand points toward target center (`side==='right'` → `'left'`; `'left'` → `'right'`; top/bottom → compare centers). Guide vertically centered on target (clamped to viewport, 8px edge padding). Panel: placed next to the guide on the target-facing side if it fits without intersecting `inflate(target, margin)`; otherwise stacked above/below the guide; final fallback the corner of the viewport farthest from the target. Everything clamped to the viewport.

- [ ] **Step 1: Write failing tests** (viewport 1440×900, guide 210×420, panel 440×260)

```ts
const base = { viewport: { width: 1440, height: 900 }, guide: { width: 210, height: 420 }, panel: { width: 440, height: 260 } };
it('target on the left → guide right, hand left', () => {
  const p = computePlacement({ ...base, target: { x: 100, y: 120, width: 500, height: 60 } });
  expect(p.side).toBe('right'); expect(p.hand).toBe('left');
});
it('target on the right → guide left, hand right', () => {
  const p = computePlacement({ ...base, target: { x: 900, y: 300, width: 400, height: 200 } });
  expect(p.side).toBe('left'); expect(p.hand).toBe('right');
});
it('full-width target → top/bottom', () => {
  const p = computePlacement({ ...base, target: { x: 20, y: 80, width: 1400, height: 200 } });
  expect(p.side).toBe('bottom');
});
it.each([
  [{ x: 100, y: 120, width: 500, height: 60 }], [{ x: 900, y: 600, width: 400, height: 250 }],
  [{ x: 20, y: 80, width: 1400, height: 200 }], [{ x: 500, y: 300, width: 300, height: 300 }],
])('guide and panel never overlap inflated target and stay in viewport (%o)', (target) => {
  const p = computePlacement({ ...base, target }); const t = inflate(target, 16);
  expect(intersects(p.guide, t)).toBe(false); expect(intersects(p.panel, t)).toBe(false);
  for (const r of [p.guide, p.panel]) { expect(r.x).toBeGreaterThanOrEqual(0); expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.x + r.width).toBeLessThanOrEqual(1440); expect(r.y + r.height).toBeLessThanOrEqual(900); }
});
it('small viewport (768×1024) still returns in-viewport rects', () => { /* tablet case, assert in-bounds */ });
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. When the guide cannot avoid the target at full size (tiny viewport), return `guide` scaled: add `scale?: number` to `Placement` (≥0.6) — test tablet case passes with scale. **Step 4:** Run → PASS. **Step 5:** Commit `feat: guide/panel placement engine`.

---

### Task 4: Speech engine and narration cue scheduler

**Files:** Create `src/tour/speech.ts`, `src/tour/cueScheduler.ts`; Test `src/tour/cueScheduler.test.ts`, `src/tour/speech.test.ts`

**Interfaces:**
- `speech.ts`:
```ts
export interface SpeakOpts { rate: number; pitch?: number; voiceURI?: string; onStart(): void; onBoundary(charIndex: number): void; onEnd(): void }
export interface SpeechEngine { speak(text: string, o: SpeakOpts): void; pause(): void; resume(): void; cancel(): void; supported: boolean }
export function webSpeechEngine(): SpeechEngine            // wraps window.speechSynthesis; supported=false if absent
export function listVoices(timeoutMs?: number): Promise<SpeechSynthesisVoice[]> // waits for 'voiceschanged' up to 1500ms, resolves [] on timeout
export function guessVoiceGender(v: { name: string }): 'male'|'female'|'unknown'
export function voicesForAvatar<T extends { name: string; lang: string }>(voices: T[], avatar: AvatarId): T[] // robot → all; else matching gender, English first
export function pitchFor(avatar: AvatarId): number         // robot 0.8, humans 1
```
  Gender name lists (case-insensitive substring): female — `female, samantha, victoria, karen, moira, tessa, fiona, zira, aria, jenny, susan, serena, allison, ava, kate, libby, sonia, natasha`; male — `male, daniel, alex, fred, david, mark, guy, ryan, thomas, george, oliver, rishi, aaron, arthur`. Check `female` before `male`.
- `cueScheduler.ts`:
```ts
export const BOUNDARY_GRACE_MS = 600, CHARS_PER_SEC = 14;
export function resolveWordIndex(text: string, word: string, from: number): number // case-insensitive whole-word, -1 if none
export interface NarrationOpts { text: string; cues: Cue[]; rate: number; pitch?: number; voiceURI?: string; voiceOn: boolean; engine: SpeechEngine;
  onCue(cue: Cue, index: number): void; onWord(charIndex: number): void; onDone(): void }
export interface Narration { start(): void; pause(): void; resume(): void; cancel(): void }
export function createNarration(o: NarrationOpts): Narration
```
- Algorithm (spec §7.3): Pre-resolve each cue to a char index: word cues use `resolveWordIndex` searching from the previous word cue's index+1; fraction cues → `Math.round(fraction * text.length)`; unresolved → `Infinity` (fires at end). Cues fire in order, each at most once, when progress char ≥ its index. Progress source: boundary `charIndex` when boundaries arrive; if none within `BOUNDARY_GRACE_MS` of `onStart`, switch to estimated progress `elapsedMs/1000 * CHARS_PER_SEC * rate` driven by a 50ms interval (elapsed excludes paused time). Voice off → no `engine.speak`; estimated timeline starts at `start()`; done when estimate ≥ length. On `onEnd` (or estimate done): fire all remaining cues in order, then `onDone()`. `onWord` is called with each progress update. `cancel()` stops timers and calls `engine.cancel()`; no callbacks after cancel.

- [ ] **Step 1: Write failing tests** with a `FakeEngine` (records calls, exposes `emitStart()`, `emitBoundary(i)`, `emitEnd()`) and `vi.useFakeTimers()`.

```ts
const text = "Looking for something specific? Let's narrow things down to the Observatory ring.";
it('fires nothing before onStart', () => { const n = mk({ cues: [{ at: { fraction: 0 }, do: 'click' }] }); n.start();
  vi.advanceTimersByTime(5000); expect(onCue).not.toHaveBeenCalled(); eng.emitStart(); vi.advanceTimersByTime(60); expect(onCue).toHaveBeenCalledTimes(1); });
it('word cue fires on matching boundary, not earlier', () => { /* cue word 'Observatory'; emitStart; emitBoundary(10) → not fired; emitBoundary(text.indexOf('Observatory')) → fired */ });
it('repeated word cues match successive occurrences', () => { expect(resolveWordIndex('go go go', 'go', 1)).toBe(3); });
it('missing word fires at end', () => { /* cue word 'Zebra' → fires only after emitEnd, before onDone */ });
it('falls back to estimated timing when no boundaries arrive', () => {
  /* rate 1, cue at text.indexOf('Observatory') = i; emitStart; advance 599ms → nothing; advance to ceil(i/14*1000)+60 → fired */ });
it('voice off: never calls speak, cues follow estimated timeline, onDone at end', () => {});
it('pause freezes estimated progress; resume continues', () => {});
it('cancel prevents further callbacks', () => {});
// speech.test.ts
it('guessVoiceGender', () => { expect(guessVoiceGender({ name: 'Google UK English Female' })).toBe('female');
  expect(guessVoiceGender({ name: 'Daniel' })).toBe('male'); expect(guessVoiceGender({ name: 'Zorg' })).toBe('unknown'); });
it('listVoices resolves [] when voiceschanged never fires', async () => { /* stub speechSynthesis.getVoices → [], advance 1500ms */ });
it('voicesForAvatar(robot) returns all; female filters', () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. **Step 5:** Commit `feat: speech engine and narration-synced cue scheduler`.

---

### Task 5: Demo action executor, undo stack, settle, scene control, Lenis

**Files:** Create `src/tour/actions.ts`, `src/tour/settle.ts`, `src/three/sceneControl.ts`, `src/lib/lenis.ts`; Test `src/tour/actions.test.ts`, `src/tour/settle.test.ts`

**Interfaces:**
- `sceneControl.ts`: `useSceneControl` zustand `{ roomYaw: number; setRoomYaw(rad: number): void; tourActive: boolean; setTourActive(b: boolean): void }`.
- `lenis.ts`: `initLenis(): Lenis` (singleton; hooks `lenis.on('scroll', ScrollTrigger.update)` and gsap ticker; disabled when motion off), `scrollToElement(el: Element, offset = -120): Promise<void>` (Lenis `scrollTo` with `onComplete`; without Lenis: `scrollIntoView({block:'center'})` then resolve after 400ms).
- `actions.ts`:
```ts
export class UndoStack { push(fn: () => void): void; undoAll(): void /* LIFO, swallows errors */ }
export interface ActionCtx { doc: Document; undo: UndoStack; scrollTo(el: Element): Promise<void>; setRoomYaw(rad: number): void; typeCharMs?: number /* 35 */ }
export async function executeCue(cue: Cue, ctx: ActionCtx): Promise<void>
export function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, v: string): void // React-compatible: prototype setter + 'input' & 'change' events
```
- Semantics: missing element → resolve silently (dev `console.warn`). `scroll` → `ctx.scrollTo(el)`. `hover` → add class `tour-hover` + dispatch `mouseenter`/`pointerenter`; undo removes + `mouseleave`. `unhover` → remove now. `click`/`openDrawer` → `el.click()`; undo: if `el` has `data-undo="<selector>"` click that selector (filters/chips put the previously active chip; room cards put `[data-tour-close="room-drawer"]`). `closeDrawer` → click `[data-tour-close=...]` resolved from selector. `type` → focus, type `value` char-by-char every `typeCharMs` via `setNativeValue`; undo restores the original value. `clear` → set '' (undo restores). `select` → `setNativeValue` (undo restores). `rotate3d` → `setRoomYaw(Number(value))`, undo → `setRoomYaw(0)`.
- `settle.ts`: `waitForSettle(el: Element, timeoutMs = 1500): Promise<DOMRect>` — resolves once two consecutive animation frames report an identical rect, or at timeout with the last rect.

- [ ] **Step 1: Write failing tests** (jsdom, fake timers where needed)

```ts
it('type writes char-by-char and undo restores', async () => {
  document.body.innerHTML = '<input name="guestName" value="x">'; const undo = new UndoStack();
  const p = executeCue({ at: { fraction: 0 }, do: 'type', selector: '[name=guestName]', value: 'Ava' }, ctx(undo)); await vi.runAllTimersAsync(); await p;
  expect((document.querySelector('input') as HTMLInputElement).value).toBe('Ava'); undo.undoAll();
  expect((document.querySelector('input') as HTMLInputElement).value).toBe('x');
});
it('hover adds tour-hover and undo removes it', async () => {});
it('click with data-undo clicks the undo target on undoAll', async () => { /* two buttons, spy on second */ });
it('missing selector resolves without throwing', async () => { await expect(executeCue({ at: { fraction: 0 }, do: 'click', selector: '#nope' }, ctx())).resolves.toBeUndefined(); });
it('rotate3d sets yaw and undo resets to 0', async () => {});
it('undoAll runs in LIFO order and continues after an error', () => {});
// settle.test.ts
it('resolves at timeout even if rect keeps changing', async () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. **Step 5:** Commit `feat: demo action executor with undo, settle and scene control`.

---

### Task 6: Guide characters (SVG robot, female, male) with blink, lip-sync, gestures, mirroring

**Files:** Create `src/tour/avatars/{GuideCharacter,Robot,Human}.tsx`, `visemes.ts`, `blink.ts`, `gestures.ts`; Test `visemes.test.ts`, `blink.test.ts`, `GuideCharacter.test.tsx`

**Interfaces:**
- `visemes.ts`: `type Viseme = 'closed'|'mid'|'open'|'wide'|'round'`; `visemesForWord(word: string): Viseme[]` — one viseme per vowel group (`a`→open, `e|i|y`→wide, `o|u`→round, fallback mid), always ends with `'closed'`; `MOUTH: Record<Viseme, { rx: number; ry: number }>` (relative, 0–1).
- `blink.ts`: `nextBlink(rand = Math.random): { delayMs: number; double: boolean }` — delay = 2000 + rand()*4000, double when a second rand() < 0.15; `BLINK_CLOSE_MS = 120`.
- `gestures.ts`: `GESTURES: Record<GestureId, { label: string; emoji: string; armPose: ArmPose }>` where `ArmPose = { shoulder: number; elbow: number; wrist: number; handShape: 'point'|'open'|'wave'|'thumb'|'explain' }` (degrees; wave/explain animate between two poses).
- `GuideCharacter.tsx` props: `{ avatarId: AvatarId; gesture: GestureId; hand: 'left'|'right'; speakingWord: string | null; rate: number; motion: boolean; size?: number }`. Characters are drawn facing/pointing to the viewer's right; `hand==='left'` mirrors the whole SVG (`scaleX(-1)`), nameplate stays unmirrored. Speaking: when `speakingWord` changes, cycle its visemes over `word.length / (CHARS_PER_SEC*rate)` seconds; mouth closes when null. Idle breathing + blink loop via `nextBlink` (disabled blink double/breath when `motion=false`, blinking itself kept). Robot/Human SVG layering and gradients follow the approved mockup; gradient ids made unique with `useId()`.

- [ ] **Step 1: Write failing tests**

```ts
it('visemesForWord', () => { expect(visemesForWord('Observatory')).toEqual(['round','wide','open','round','wide','closed']);
  expect(visemesForWord('hmm')).toEqual(['mid','closed']); });
it('nextBlink bounds', () => { expect(nextBlink(() => 0).delayMs).toBe(2000); expect(nextBlink(() => 0.999).delayMs).toBeLessThan(6000);
  expect(nextBlink(() => 0.1).double).toBe(true); });
it('hand=left mirrors the figure', () => { render(<GuideCharacter avatarId="robot" gesture="point" hand="left" speakingWord={null} rate={1} motion />);
  expect(screen.getByTestId('guide-figure')).toHaveStyle({ transform: 'scaleX(-1)' }); });
it.each(['robot','male','female'] as const)('renders %s with unique gradient ids when two instances mount', (id) => {
  const { container } = render(<><GuideCharacter avatarId={id} gesture="wave" hand="right" speakingWord={null} rate={1} motion /><GuideCharacter avatarId={id} gesture="wave" hand="right" speakingWord={null} rate={1} motion /></>);
  const ids = [...container.querySelectorAll('[id]')].map(e => e.id); expect(new Set(ids).size).toBe(ids.length); });
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (Framer Motion for arm pose springs and mouth `ry`). **Step 4:** Run → PASS; visually check in a temporary `/dev/avatars` route (remove before commit) all 3 avatars × 5 gestures × both hands. **Step 5:** Commit `feat: animated SVG guide characters`.

---

### Task 7: Tour runtime — session store, controller, spotlight, panel, mini-HUD, Help wiring

**Files:** Create `src/tour/runtimeStore.ts`, `TourController.tsx`, `Spotlight.tsx`, `GuidePanel.tsx`, `MiniHud.tsx`; Modify `src/components/Navbar.tsx`, `src/App.tsx`; Test `src/tour/runtimeStore.test.ts`

**Interfaces:**
- Consumes: Tasks 2–6.
- `runtimeStore.ts`:
```ts
export function resolvePlayableSteps(page: PageTour | undefined, exists: (target: string) => boolean): Step[] // enabled steps whose target exists OR is 'room-drawer'-style targets opened by the previous step's cues (rule: keep a step if exists(target) OR any cue in the previous kept step has do==='openDrawer')
export interface TourSession { active: boolean; route: string | null; source: 'saved'|'draft'; steps: Step[]; index: number; paused: boolean; speakingWord: string | null }
export const useTourRuntime: { start(route: string, source?: 'saved'|'draft'): { started: boolean; reason?: 'disabled'|'empty' }; toggleForRoute(route: string): void;
  next(): void; prev(): void; pause(): void; resume(): void; stop(): void; setSpeakingWord(w: string | null): void; registerStopHook(fn: () => void): () => void }
```
  `start` while active → `stop()` first. `stop()` runs every registered stop hook (controller registers narration cancel + `undo.undoAll()` + `setTourActive(false)`). `toggleForRoute`: active → stop; else start; on `{started:false}` → `toast('No tour for this page yet')`.
- `TourController.tsx` (mounted once in App): on route change while active → `stop()`. For the current step: target = `[data-tour="<target>"]`; if missing at run time → `next()`. `await scrollToElement` → `waitForSettle` → `computePlacement` (guide 210×420, panel measured) → render Spotlight (SVG mask, rounded cutout r=18, glow ring, animated with Framer) + GuideCharacter (gesture = step.gesture ?? config.guide.gestureId) + GuidePanel or MiniHud → `createNarration` with step script, voice = step.voiceURI ?? guide.voiceURI, pitch = `pitchFor(avatar)`, `onCue` → `executeCue` (queued: cues execute sequentially; next cue waits for previous action to finish), `onWord` → `setSpeakingWord` + panel spoken-word highlight. On done: if `autoAdvance`, `next()` after `AUTO_ADVANCE_DELAY_MS`; last step → stop. Recompute placement on `resize` and `scroll` (rAF-throttled). While active: `useSceneControl.setTourActive(true)` (canvases get `pointer-events:none`), overlay blocks page clicks except panel/HUD/guide. Keyboard: ←/→ prev/next, Esc stop, Space pause/resume. Focus trap within panel when visible; `aria-live="polite"` region with the script.
- Panel visibility: effective = `config.playback.panelVisible && page.showPanel && step.showPanel !== false`. Hide → `setPlayback({ panelVisible: false })` (persists across steps and runs); Show → `true`. Panel controls: Prev, Pause/Resume, Next, Voice on/off, Speed (0.75–1.5 step 0.25), Auto-advance, Hide, Close; progress dots; kicker `"<Page> · i of n"` (UI chrome only, never spoken). Panel/voice/speed/auto changes via `setPlayback`.
- `source` decides config: `'draft'` → `useTourConfig.getState().draft`, else `saved`.

- [ ] **Step 1: Write failing tests**

```ts
it('resolvePlayableSteps skips disabled and missing targets', () => {
  const page = { enabled: true, showPanel: true, steps: [s('a'), { ...s('b'), enabled: false }, s('c')] };
  expect(resolvePlayableSteps(page, t => t !== 'c').map(x => x.id)).toEqual(['a']); });
it('keeps a drawer step when the previous step opens it', () => {});
it('start on disabled page returns reason disabled', () => {});
it('start while active stops first (stop hooks run once)', () => { const hook = vi.fn(); useTourRuntime.getState().registerStopHook(hook);
  useTourRuntime.getState().start('/rooms'); useTourRuntime.getState().start('/rooms'); expect(hook).toHaveBeenCalledTimes(1); });
it('stop runs hooks and resets session', () => {});
it('source draft uses draft steps', () => { /* editDraft change title, start('/rooms','draft'), expect steps[0].title changed */ });
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement store, then components. **Step 4:** Run → PASS. Manually: add a throwaway `data-tour` on the placeholder Rooms heading, click Help → spotlight, guide, voice, Hide → HUD persists to next step, Esc exits. **Step 5:** Commit `feat: help tour runtime with spotlight, guide, panel and mini-HUD`.

---

### Task 8: Rooms and Bookings pages (with demo-action hooks)

**Files:** Create `src/data/rooms.ts`, `src/data/bookings.ts`, `src/pages/rooms/filterRooms.ts`, `src/components/Drawer.tsx`; Modify `src/pages/Rooms.tsx`, `src/pages/Bookings.tsx`; Test `src/pages/rooms/filterRooms.test.ts`

**Interfaces:**
- `rooms.ts`: `export interface Room { id: string; name: string; ring: 'A'|'B'|'C'; categories: ('observatory'|'zero-g'|'family')[]; guests: number; pricePerNight: number; view: 'Earth'|'Moon'|'Deep space'; palette: [string, string]; amenities: string[] }`; `ROOMS: Room[]` (24, deterministic, fictional names e.g. "Aurora Observatory Suite").
- `filterRooms(rooms: Room[], q: { search: string; chip: ChipSlug; sort: 'earth'|'price-asc'|'price-desc' }): Room[]`; `type ChipSlug = 'all'|'ring-a'|'ring-b'|'observatory'|'zero-g'|'family'`.
- `Drawer.tsx`: `{ open: boolean; onClose(): void; title: string; dataTour?: string; children }` — glass slide-in from right (Framer), close button has `data-tour-close={dataTour}`; Esc closes (ignored while tour active, since tour owns Esc).
- Rooms markup contract: search input `data-tour-input="room-search"` inside `[data-tour=search]`; chips `data-chip=<slug>` + `aria-pressed`, each chip's `data-undo` = selector of the chip active at render time; grid `[data-tour=room-grid]` with cards `data-room-id`, card `data-undo='[data-tour-close="room-drawer"]'`; drawer `dataTour="room-drawer"` with `[data-tour=room-drawer]` on its panel, containing `<RoomPreview/>` placeholder div (filled in Task 10). Cards: tilt toward cursor (Framer, gated by motion), `.tour-hover` class produces the same lifted/tilted state. Layout animates reflow on filter change (`layout` prop).
- Bookings: `[data-tour=bookings-table]` (30 bookings), `[data-tour=new-booking-btn]` opens the form panel `[data-tour=booking-form]` (fields named per contract; `launchDate` is `<input type=date>`, `roomId` a `<select>` of ROOMS), `[data-tour=summary-panel]` updates live from form values. Form "Confirm" just toasts "Booking saved (demo)". Form open button `data-undo` = selector of the form's close button.

- [ ] **Step 1: Write failing tests**

```ts
it('chip filters by ring and category', () => { expect(filterRooms(ROOMS, { search: '', chip: 'observatory', sort: 'earth' }).every(r => r.categories.includes('observatory'))).toBe(true);
  expect(filterRooms(ROOMS, { search: '', chip: 'ring-a', sort: 'earth' }).every(r => r.ring === 'A')).toBe(true); });
it('search matches name and amenities case-insensitively', () => {});
it('price sort orders ascending/descending', () => {});
it('ROOMS has 24 rooms with unique ids', () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement data, filter, pages per mockup (Rooms screen in the mockup is the reference). **Step 4:** Run → PASS; manually verify chips, search, drawer, booking form + summary in both themes. **Step 5:** Commit `feat: rooms and bookings pages`.

---

### Task 9: Home (layout) and Dashboard bento

**Files:** Create `src/data/dashboard.ts`; Modify `src/pages/Home.tsx`, `src/pages/Dashboard.tsx`

**Interfaces:**
- `dashboard.ts`: `KPIS: { id: 'occupancy'|'arrivals'|'revenue'|'satisfaction'; label: string; value: string; delta: number; spark: number[] }[]`, `REVENUE: { month: string; value: number }[]` (12), `DOCKINGS`, `ACTIVITY` (fictional).
- Home: hero section `[data-tour=hero]` (headline "Sleep above the atmosphere.", CTA buttons; right side reserved `<div id="station-slot">` for Task 10), `[data-tour=featured-suites]` (3 tilt cards from ROOMS), `[data-tour=amenities]` bento, `[data-tour=cta-book]`.
- Dashboard bento grid: tiles `kpi-occupancy`, `kpi-arrivals` (with hover tooltip, `.tour-hover` shows the tooltip too), `orbit-tracker` (slot for Task 10 globe), `revenue-chart` (SVG bar chart, bars `data-bar=<month>`, hovered/`tour-hover` bar shows value), `docking-schedule`, `activity-feed`.

- [ ] **Step 1:** Implement both pages per spec §6 and mockup style. **Step 2:** `npm run build` passes; manually check both themes, 1440 and 768 widths, and that every `data-tour` value in the table exists (`document.querySelectorAll('[data-tour]')` in console). **Step 3:** Commit `feat: home layout and dashboard bento`.

---

### Task 10: 3D scenes — station hero with scroll, orbit globe, room preview

**Files:** Create `src/three/LazyCanvas.tsx`, `StationScene.tsx`, `OrbitGlobe.tsx`, `RoomPreview.tsx`; Modify `Home.tsx`, `Dashboard.tsx`, `Rooms.tsx`, `src/main.tsx` (call `initLenis()`)

**Interfaces:**
- Consumes: `useSceneControl` (Task 5), `useMotionPref`, `useTheme`.
- `LazyCanvas`: `{ children; className; camera?; fallback? }` — `React.lazy`-loaded R3F `<Canvas dpr={[1, 2]}>`; `frameloop` switches to `'never'` when off-screen (IntersectionObserver) and `'demand'` when motion is off; `pointer-events:none` when `tourActive`.
- `StationScene`: procedural station (torus rings, spokes, hub, solar panels with emissive edges), Earth sphere with layered shader/gradient material + atmosphere glow, starfield (drei `Stars`), postprocessing `Bloom` + subtle `DepthOfField`. ScrollTrigger (scrub, no pin) over the Home page: camera dolly from far to near and station slow rotation tied to scroll progress. Light theme: brighter sky gradient, lower star opacity.
- `OrbitGlobe`: small globe + orbit line + moving station dot.
- `RoomPreview`: procedural room interior (bed, window with Earth, floor glow) with drei `OrbitControls` (no zoom/pan); applies `roomYaw` from store with damping when changed.

- [ ] **Step 1:** Implement scenes; keep each scene file < 250 lines. **Step 2:** `npm run build` passes; in Chrome: hero animates on scroll smoothly, globe renders, drawer preview rotates by drag and when `useSceneControl.getState().setRoomYaw(1.2)` is called from console; Motion off stops continuous animation; no console errors. **Step 3:** Commit `feat: 3D station hero, orbit globe and room preview`.

---

### Task 11: Studio shell — command navbar, mode switcher, nameplate, playback, Test Tour

**Files:** Create `src/studio/{StudioPage,CommandNav,ModeSwitcher,NamePlate,PlaybackPopover}.tsx`; Modify routes in `src/main.tsx`; Test `src/studio/StudioPage.test.tsx`

**Interfaces:**
- `ModeSwitcher`: `{ mode: StudioMode; onChange(m: StudioMode): void }`, `type StudioMode = 'avatars'|'gestures'|'voice'|'scripts'`. Concentric glass track, Framer `layoutId` pill with spring (stiffness 500, damping 32) whose gradient uses the mode accent; magnetic hover (items translate ≤ 6px toward cursor, fading trail of 3 ghost dots); prismatic top rim (conic gradient) tinted to the active accent; cursor-tracking radial spotlight inside the bar. All motion gated by `useMotionPref`. Keyboard: arrow keys move between modes (`role="tablist"`).
- `NamePlate`: shows `draft.guide.name`; click → inline input; Enter saves to draft, Esc cancels; `data-tour="studio-guide-name"`.
- Right cluster: Motion toggle (`setStudioMotion`), Test Voice (speaks "Hi, I'm <name>. I'll be your guide aboard Stellar Stays." with current draft voice/pitch; hero avatar lip-syncs via a local speakingWord state), `PlaybackPopover` (`data-tour="studio-playback"`: Pop-Up Panel, Voice, Auto-Advance, Speed 0.75–1.5, Save → `save()`, Reset → `resetToDefaults()` after an in-app confirm popover), `Test Tour` CTA (`data-tour="studio-test-tour"`) with a page picker (default `/rooms`): `navigate(route)` then `useTourRuntime.getState().start(route, 'draft')` after the route renders.
- Unsaved guard: `useBlocker` blocks leaving the Studio when `dirty`, except navigations triggered by Test Tour (set a `testTourNavigating` ref) → in-app glass dialog "Discard unsaved tour changes?" with Save / Discard / Stay.
- `StudioPage` layout: CommandNav on top, stage below (`data-tour="studio-stage"`); renders the current mode component (Tasks 12–13; until then placeholders). Mode switcher root has `data-tour="studio-modes"`.

- [ ] **Step 1: Write failing tests**

```ts
it('switching modes updates aria-selected', async () => { render(<Memory><StudioPage/></Memory>); await user.click(screen.getByRole('tab', { name: /voice/i }));
  expect(screen.getByRole('tab', { name: /voice/i })).toHaveAttribute('aria-selected', 'true'); });
it('nameplate edits draft and marks dirty', async () => {});
it('Test Tour starts the tour from draft on the chosen route', async () => { const spy = vi.spyOn(useTourRuntime.getState(), 'start');
  /* edit draft, click Test Tour */ expect(spy).toHaveBeenCalledWith('/rooms', 'draft'); });
it('playback Save commits draft', async () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement per the Studio mockup. **Step 4:** Run → PASS; manually check hover effects and theme sync. **Step 5:** Commit `feat: tour studio command navbar and playback controls`.

---

### Task 12: Studio Avatars, Gestures and Voice modes

**Files:** Create `src/studio/modes/{AvatarsMode,RotaryDial,GesturesMode,VoiceMode}.tsx`; Test `src/studio/modes/RotaryDial.test.tsx`, `VoiceMode.test.tsx`

**Interfaces:**
- `RotaryDial`: `{ items: { id: AvatarId; label: string }[]; value: AvatarId; onChange(id: AvatarId): void }` — thumbnails on a curved arc below the pedestal (angle step 9°, radius 440 as in mockup); drag horizontally rotates (snap to nearest with spring on release), wheel moves ±1, click selects, ←/→ keys when focused; `role="listbox"`, items `role="option"`.
- `AvatarsMode`: info column (kicker "Guide 0n / 03", name, description, three stat bars), hero `GuideCharacter` (size 250, `gesture` = draft gesture, occasional idle wave every ~8s when motion on) on illuminated pedestal (light beam, glowing top, reflection ring), Left/Right arrow buttons, `RotaryDial`. Selecting sets `draft.guide.avatarId` and, if the current voice's gender doesn't match, clears `voiceURI`.
- `GesturesMode`: grid of `GESTURES` cards (each a mini animated arm/hand preview, animate on hover); select → `draft.guide.gestureId`, plays it on the hero avatar.
- `VoiceMode`: `listVoices()` → `voicesForAvatar`; "Show all voices" toggle; each row: name, lang, Preview ▶ (speaks sample line, hero lip-syncs), Select → `draft.guide.voiceURI`. Empty list → "Using your browser's default voice" + Preview still works.

- [ ] **Step 1: Write failing tests**

```ts
it('dial: click selects, ArrowRight moves to next, wraps', async () => {});
it('dial: wheel down selects next', async () => {});
it('voice mode lists only female voices for female avatar, all when toggled', async () => { /* mock listVoices */ });
it('voice mode empty list shows default-voice message', async () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS; manually: drag dial, arrows, gesture preview, voice preview with lip-sync. **Step 5:** Commit `feat: studio avatars, gestures and voice modes`.

---

### Task 13: Studio Scripts editor

**Files:** Create `src/studio/modes/ScriptsMode.tsx`, `src/studio/scriptsUtil.ts`; Test `src/studio/scriptsUtil.test.ts`, `src/studio/modes/ScriptsMode.test.tsx`

**Interfaces:**
- `scriptsUtil.ts`: `cueWarnings(step: Step): number[]` (indexes of word cues whose word isn't in the script, via `resolveWordIndex` sequence logic); `estimateSeconds(script: string, rate: number): number` (= length / (14*rate), 1 decimal); `downloadJson(filename: string, text: string): void`.
- Layout: left pane = page list (route label, page enabled toggle, page show-panel toggle) → expands to section list (enabled toggle, show-panel toggle, ▲/▼ via `moveStep`). Right pane for selected section: Title, Script (textarea, char count, "≈ N s"), Tip, Gesture override select (`— default —` + GESTURES), Voice override select (`— guide voice —` + all voices), read-only cue list (`on "word" → click [data-chip=observatory]`) with ⚠ badge "will fire at end of narration" per `cueWarnings`, **Preview audio** (narrates script with chosen voice, no actions). Footer: Save (`save()`), Export JSON (`downloadJson('stellar-tour-config.json', exportConfig(draft))`), Import JSON (file input → `importText`, error toast on failure, success toast otherwise), Reset page (`resetPage(route)`), unsaved-changes dot.

- [ ] **Step 1: Write failing tests**

```ts
it('cueWarnings flags cues whose word was removed', () => {
  const st = { ...step, script: 'Pick a ring.', actions: [{ at: { word: 'Observatory' }, do: 'click', selector: 'x' } as Cue] };
  expect(cueWarnings(st)).toEqual([0]); });
it('estimateSeconds', () => expect(estimateSeconds('a'.repeat(140), 1)).toBe(10));
it('editing a script updates draft and shows unsaved indicator', async () => {});
it('import of invalid file shows error and keeps draft', async () => {});
it('toggling a section off sets enabled=false in draft', async () => {});
```
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS. **Step 5:** Commit `feat: studio scripts editor with import/export`.

---

### Task 14: Default tour content, Studio tour, end-to-end verification

**Files:** Modify `src/tour/defaultConfig.ts`; Test `src/tour/defaultConfig.test.ts`

**Interfaces:** Consumes the `data-tour` and selector contracts above.

- Content: write natural scripts for every target in the table (1–3 sentences, second person, never numbered, no "click Next"). Cues per spec, at minimum:
  - `/` : `hero` scroll; `featured-suites` hover first card on word "suites"; `cta-book` hover button.
  - `/dashboard`: `kpi-occupancy` hover on "occupancy"; `revenue-chart` hover `[data-bar="Aug"]` on "August".
  - `/rooms`: `search` type "spa" on word "search" then clear at end (fraction 1); `filter-chips` click `[data-chip="observatory"]` on "Observatory"; `room-grid` hover first card on "suite", `openDrawer` first card on "open" (so `room-drawer` step is playable); `room-drawer` `rotate3d` value `1.2` on "around", `closeDrawer` at fraction 1.
  - `/bookings`: `new-booking-btn` click on "new"; `booking-form` type guestName "Commander Ava Reyes" on "name", email "ava.reyes@example.com" on "email", select `launchDate` "2087-03-14" on "launch", select `roomId` (first room id) on "suite".
  - `/settings/tour-studio`: one step per studio target, no actions except hover on `studio-test-tour`.
  - Guide defaults: `{ name: 'Nova', avatarId: 'robot', gestureId: 'point' }`; playback `{ panelVisible: true, voiceOn: true, autoAdvance: true, rate: 1 }`.

- [ ] **Step 1: Write failing tests**

```ts
it('default config validates', () => expect(validateConfig(defaultConfig).ok).toBe(true));
it('no script says "step" + number', () => { for (const p of Object.values(defaultConfig.pages)) for (const s of p.steps) expect(s.script).not.toMatch(/\bstep\s*\d/i); });
it('every word cue word exists in its script', () => { for (const p of Object.values(defaultConfig.pages)) for (const s of p.steps) expect(cueWarnings(s)).toEqual([]); });
it('every route in the target table is present with its targets', () => { /* compare to the table */ });
```
- [ ] **Step 2:** Run → FAIL (placeholders lack cues) → write content → PASS.
- [ ] **Step 3: E2E verification in Chrome** (browser automation, `npm run dev`). For each route: click Help → confirm spotlight on each target, guide never over target, hand points toward it, narration audible, each action happens only after its word is spoken (watch panel highlight), Esc restores page state (filters reset, drawer closed, form values cleared). Hide panel → HUD stays across steps and on the next tour run → Show panel. In Studio: switch to female avatar + a female voice + "wave", rename to "Aria", edit the `/rooms` filter-chips script → Test Tour → changes visible without saving; return → draft intact; Save; reload → persisted; Export, edit name in file, Import → applied; import garbage → error, unchanged. Toggle global theme → Studio follows. Motion off → animations calm. Run `npx vitest run` and `npm run build`; both must pass.
- [ ] **Step 4:** Commit `feat: default tour scripts and end-to-end polish`.
