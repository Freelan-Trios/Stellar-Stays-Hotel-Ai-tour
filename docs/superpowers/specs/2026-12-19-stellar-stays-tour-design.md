# Stellar Stays — Interactive Website Tour & Tour Configuration Studio

Date: 2026-12-19
Status: Draft for approval

## 1. Intent

Build a **sample website** that demonstrates an enterprise-grade interactive
website tour and a tour authoring studio. The host app is a fictional space-hotel
booking platform, **Stellar Stays** (orbital station rooms). The host app exists
to give the tour realistic things to point at and act on; the tour and the
studio are the real product being showcased.

Success = someone opens the site, clicks **Help** on any page, and a narrated
animated guide walks through that page, performing live UI actions in sync with
its voice; then they open **Settings → Tour Studio**, change the guide, voice,
or scripts, click **Test Tour**, and see the change immediately.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every feature in the original brief (section 6, 7) works in Chrome and Edge.
- Modern 2026 visual language: liquid glass, bento grids, spatial depth,
  state-communicating motion, scroll-driven 3D hero.
- Fully client-side: `npm install && npm run dev` and it works. No backend, no
  API keys.

**Non-goals**
- Real booking, payments, auth, multi-user config, server persistence.
- Paid / cloud TTS.
- Photorealistic 3D characters.
- Mobile-first polish (must not break on tablet widths ≥ 768px; phone is
  best-effort).

**Anti-goals (failure even if it technically works)**
- Any UI demo action happening *before* the narration speaks about it.
- The guide covering the highlighted element.
- Narration that sounds robotic/numbered ("Step 1…").
- Imitating any real brand, product or company.

## 3. Constraints

- Browser Web Speech API only. Voice list varies by OS/browser. Firefox has
  unreliable `onboundary` events → fallback timing required.
- No rigged 3D character assets available → guides are 2D/2.5D SVG.
- Must respect `prefers-reduced-motion` and the Studio `Motion` toggle.
- Not a git repo currently; specs live in `docs/superpowers/specs/`.

## 4. Approaches considered

| Area | Options | Chosen | Why |
|---|---|---|---|
| Framework | Vanilla JS / Next.js / React+Vite | **React 18 + TS + Vite** | Two big shared-state UIs; no SSR need |
| Guides | A: stylized layered SVG on 3D world · B: procedural 3D (robot fine, humans toy-like) · C: realistic GLB with visemes (no assets) | **A** | Reliable lip-sync/blink/hand-flip, consistent look; 3D scenes still deliver wow |
| Voice | Web Speech API / cloud TTS | **Web Speech API** | Free, offline, no keys; boundary events for sync |
| Demo domain | CRM / Skyport / Stellar Stays / others | **Stellar Stays** | Fits the game-showroom Studio aesthetic and 3D theme |

Decisions on guides, stack and domain were delegated by the user to Claude
("go with your decision").

## 5. Stack

- Vite, React 18, TypeScript (strict), React Router v6
- Tailwind CSS + hand-written CSS for glass / prism effects (CSS variables for theme)
- Framer Motion (UI springs, layout animations, avatar part animation)
- Zustand + `persist` middleware (localStorage) for theme, tour config, playback prefs
- React Three Fiber + drei + @react-three/postprocessing (bloom, DOF) for 3D scenes
- GSAP ScrollTrigger + Lenis for the scroll-driven hero
- Mock data generated locally (static TS modules, deterministic seed)

## 6. Host app: Stellar Stays

Global shell: liquid-glass top navbar — logo, nav links (Home, Dashboard, Rooms,
Bookings, Settings), Light/Dark theme toggle, **Help** button.

Theme: dark = deep-space navy/violet with nebula gradients; light = pearl/ice
with soft aurora tints. Single theme source (Zustand), applied via
`data-theme` on `<html>`. Studio follows it; no separate studio toggle.

### Pages and `data-tour` sections

1. **Home `/`** — scroll-driven 3D hero (R3F): rotating orbital station, Earth
   backdrop, starfield, bloom; camera dollies as user scrolls; headline + CTA in
   glass overlay. Sections: `hero`, `featured-suites` (3 tilt cards),
   `amenities` (bento of zero-G spa, observatory deck, etc.), `cta-book`.
   Demo actions: scroll to section, hover a suite card (tilt/lift).
2. **Dashboard `/dashboard`** (station operator view) — bento grid:
   `kpi-occupancy`, `kpi-arrivals`, `orbit-tracker` (small R3F globe with
   station orbit), `revenue-chart`, `docking-schedule`, `activity-feed`.
   Demo actions: hover KPI tile (tooltip), highlight a chart bar.
3. **Rooms `/rooms`** — `search`, `filter-chips` (Ring A / Ring B /
   Observatory / Zero-G / Family pods), `sort`, `room-grid` (cards with
   tilt + 3D thumbnail), `room-drawer` (detail drawer with interactive 3D room
   preview via R3F, amenities, price, "Reserve").
   Demo actions: type in search, click filter chip, hover card, click card →
   drawer opens, rotate 3D preview, close drawer.
4. **Bookings `/bookings`** — `bookings-table`, `new-booking-btn`,
   `booking-form` (guest name, email, launch date, room select, special
   requests), `summary-panel`.
   Demo actions: open form, type sample input char-by-char ("Commander Ava
   Reyes", sample email, pick date, pick room), show summary; tour **reverts all
   sample input** on end/skip.
5. **Settings `/settings`** — tabs: General (placeholder), **Tour Studio**
   (`/settings/tour-studio`). Studio itself has `data-tour` sections and its own
   tour.

Mock data: ~24 rooms, ~30 bookings, KPIs, activity events. All names fictional.

## 7. Tour runtime

### 7.1 Data model (shared with Studio)

```ts
TourConfig {
  version: 1
  guide: { name: string; avatarId: 'robot'|'male'|'female'; gestureId; voiceURI?: string }
  playback: { panelVisible: boolean; voiceOn: boolean; autoAdvance: boolean; rate: number /*0.75–1.5*/ }
  pages: Record<routePath, PageTour>
}
PageTour { enabled: boolean; showPanel: boolean; steps: Step[] }
Step {
  id; target: string            // data-tour value
  enabled: boolean; showPanel?: boolean
  title: string; script: string; tip?: string
  gesture?: GestureId; voiceURI?: string   // per-section overrides
  actions?: Cue[]
}
Cue { at: { word: string } | { fraction: number }   // trigger point in narration
      do: 'scroll'|'hover'|'unhover'|'click'|'type'|'clear'|'select'|'openDrawer'|'closeDrawer'|'rotate3d'
      selector?: string; value?: string }
```

Default config ships in code; Studio edits persist to localStorage; export/import
as JSON (validated, version-checked; invalid import shows an error, no change).

### 7.2 Flow
- **Help** button → load `pages[currentRoute]`; if disabled/missing, show a
  toast "No tour for this page yet". Only current-route steps run.
- Steps whose target isn't in the DOM are skipped silently (logged in dev).
- Before a step: scroll target into view (Lenis-aware), wait for settle.
- Spotlight: full-screen SVG mask with rounded cutout + soft glow ring,
  animated between targets; click-through blocked except on the panel/guide.
- Keyboard: ←/→ prev/next, Esc exits, Space pause/resume. Focus trapped in
  panel when visible. `aria-live` region mirrors the script text.
- On exit: undo every demo action (restore input values, close drawers,
  remove forced hover, reset filters to pre-tour state via a per-action undo
  stack).

### 7.3 Narration-synced actions (core rule)
- Speech via `SpeechSynthesisUtterance`. Actions fire only on cue:
  - `{word}` cue → fires on the `onboundary` event for the first occurrence of
    that word at/after the previous cue's position.
  - `{fraction}` cue → fires when estimated spoken progress reaches it.
  - Fallback when boundary events don't arrive within 600ms of `onstart`:
    estimated timing (chars / (≈14 chars/s × rate)), started *from* `onstart`.
  - Voice off: same estimated timeline runs silently with text highlighting,
    so actions still follow the text pacing.
- Never fire before `onstart`. Cues missed (e.g. word not found) fire at
  `onend`.
- Auto-advance: next step 900ms after narration and all cues complete.
- Pause pauses speech and the cue clock together.

### 7.4 Guide character
- Three SVG characters (robot, male, female), full body, layered parts: head,
  eyes/eyelids, brows, mouth, torso, arms (upper/fore/hand), legs; soft
  gradient shading + rim light to sit convincingly over 3D scenes; idle
  breathing sway.
- **Blink:** random 2–6s interval, occasional double-blink, 120ms close.
- **Lip-sync:** mouth driven by boundary events + per-word syllable estimate
  cycling viseme shapes (closed / mid / open / wide / round "o"); falls back to
  amplitude-like oscillation on the estimated timeline. Mouth closes on pause/end.
- **Gestures (selectable):** point, open-palm present, wave, thumbs-up,
  two-hand explain. Default per-step gesture; step override allowed.
- **Placement:** compute target rect; choose the side (left/right, then
  above/below if needed) with most free space, opposite the target; guide never
  intersects target rect (+16px margin); gesturing arm mirrors (`left`/`right`)
  to point toward target; recompute on resize/scroll; animated with springs.
- Guide shown with name nameplate (from Studio).

### 7.5 Explanation panel
- Glass panel near the guide (not over target): title, script with spoken-word
  highlight, tip callout, progress dots, controls: Prev / Next / Pause, Voice
  on/off, Speed (0.75×–1.5×), Auto-advance toggle, Close, **Hide Panel**.
- **Hide Panel** → collapses to a mini-HUD pill (avatar face, step x/n, play/
  pause, next, "Show panel"). Hidden state persists across steps (and is stored
  in `playback.panelVisible`) until re-shown.
- Per-page/per-step `showPanel=false` → tour runs with mini-HUD only.

## 8. Tour Configuration Studio (`/settings/tour-studio`)

Aesthetic: game character-select showroom. Full-height stage with nebula
backdrop (dark) / soft aurora (light), illuminated pedestal, floor reflection.

### 8.1 Command navbar (liquid glass, "prism" style)
- **Left:** concentric glass segmented switcher `Avatars | Gestures | Voice |
  Scripts`:
  - spring-gliding active pill (Framer `layoutId`) whose color shifts per mode
    (Avatars violet, Gestures cyan, Voice amber, Scripts emerald);
  - magnetic hover: items pull slightly toward cursor, with a fading trail;
  - prismatic top rim (conic gradient) that tints to the active mode;
  - cursor-tracking radial spotlight inside the glass.
- **Right:** editable **Guide** nameplate (inline edit, Enter to save),
  **Motion** toggle (reduces all studio + tour motion), **Test Voice**,
  **Playback** popover (Pop-Up Panel on/off, Voice on/off, Auto-Advance,
  Speed slider, Save, Reset to defaults), **Test Tour** CTA (runs the tour of a
  chosen page: navigates there and starts it).

### 8.2 Modes
- **Avatars:** hero preview of the selected guide on the pedestal (idle
  animation, occasional blink/wave); Left/Right arrows; curved rotary dial
  below (arc of avatar thumbnails) — drag to rotate, wheel to scroll, click to
  select, snaps with spring.
- **Gestures:** grid of gesture cards, each animating on hover; selecting plays
  it on the hero avatar.
- **Voice:** list of available browser voices filtered to match the avatar's
  gender (heuristic by known voice names; "Show all voices" toggle as escape
  hatch since gender isn't exposed by the API); robot gets any voice plus a
  slightly lowered pitch. Preview button per voice; hero avatar lip-syncs.
- **Scripts:** two-pane editor. Left: page list → section list (with enable
  toggles, show-panel toggles, drag-free ordering via up/down buttons). Right:
  fields for title, script (textarea with char count + estimated duration),
  tip, gesture override, voice override, read-only cue list summary; **Preview
  audio** button. Footer: **Save** (persists, live tour updates immediately),
  **Export JSON**, **Import JSON**, **Reset page**.
  Unsaved changes indicator; leaving with unsaved changes prompts in-app (not
  `window.confirm`).

## 9. Visual system
- Tokens via CSS variables per theme: surfaces, glass tint/blur, borders,
  accent per mode, text.
- Typography: a geometric display face for headings and a clean sans for UI
  (self-hosted via `@fontsource`, e.g. Space Grotesk + Inter).
- Glass: `backdrop-filter: blur() saturate()`, inner highlight, 1px gradient
  border, subtle noise; opaque reading zones for long text (contrast AA).
- Motion: springs for UI, 200–400ms; everything gated by reduced-motion.
- 3D: lazy-load R3F scenes; pause rendering when off-screen; cap DPR at 2.

## 10. Scripts (default copy)
Natural, second-person, short (1–3 sentences per section), never numbered.
Example (Rooms filters): "Looking for something specific? Let's narrow things
down to the Observatory ring — notice how the suites rearrange instantly."
Cue on word "Observatory" → click that chip.

## 11. Testing
- Vitest unit tests for: placement algorithm (side choice, no overlap, hand
  flip), cue scheduler (no cue before start, word matching, fallback timing,
  pause), config import validation, undo stack.
- Manual verification in Chrome via browser automation: Help tour per page,
  hide panel persistence, Studio edit → Test Tour reflects change.

## 12. Resolved details (Claude's calls, from builder review)

1. **Test Tour with unsaved edits:** Test Tour runs the *draft* config (store
   holds `saved` + `draft`; runtime reads `draft` when launched from the Studio,
   `saved` otherwise). Navigating via Test Tour does not trigger the unsaved
   prompt; the draft survives the round trip (draft kept in store, returning to
   the Studio restores it). Leaving the Studio any other way with a dirty draft
   shows the in-app prompt.
2. **3D vs tour layers:** No scroll-hijacking or pinned sections. The Home hero
   uses ScrollTrigger in scrub mode on normal document scroll. The cue
   executor drives state programmatically: `scroll` → `lenis.scrollTo(target,
   {onComplete})`; `rotate3d` → sets a value in a small Zustand `sceneControl`
   store the R3F scene reads. "Settle" = Lenis complete + two animation frames
   with an unchanged target rect. Spotlight/guide live in a portal above the
   canvas (z-index), and the canvas has `pointer-events: none` during tours.
3. **Studio tour & route keys:** Route keys are exact paths
   (`/settings/tour-studio` is its own key; `/settings` redirects to it). The
   Studio's own tour is listed in Scripts mode like any other page. Edits only
   take effect on the next run, so there's no recursion. Help on the Studio
   tours the Studio; Test Tour has a page picker that defaults to `/rooms`.
4. **Cues in the editor:** Cues stay read-only (selector authoring is out of
   scope), but the editor shows a warning badge on any `{word}` cue whose word
   no longer appears in the script ("will fire at end of narration").
5. **Config migration:** `version` field; if the stored version ≠ the shipped
   version, replace with defaults (after a toast offering an export of the old
   one). Same version: merge per page, so new default pages appear.
6. **Browsers:** Chrome/Edge fully supported and tested. Safari/Firefox must
   not crash and use the estimated-timing fallback; not separately tested.

## 13. Left to the builder
- Exact SVG artwork, colors within the described palettes, copy for all scripts.
- 3D scene composition (procedural geometry; no external model downloads needed,
  optional CC0 textures only if bundled locally).
- Component/file structure, test granularity.
