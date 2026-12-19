import { resolvePlayableSteps, useTourRuntime } from './runtimeStore';
import { useTourConfig } from './configStore';
import type { Step } from './types';

const s = (id: string, extra: Partial<Step> = {}): Step => ({ id, target: id, enabled: true, title: id, script: 'Hi.', ...extra });

function mountTargets(...ids: string[]) {
  document.body.innerHTML = ids.map((t) => `<div data-tour="${t}"></div>`).join('');
}

beforeEach(() => {
  useTourRuntime.getState().stop();
  useTourConfig.getState().resetToDefaults();
  document.body.innerHTML = '';
});

it('resolvePlayableSteps skips disabled and missing targets', () => {
  const page = { enabled: true, showPanel: true, steps: [s('a'), s('b', { enabled: false }), s('c')] };
  expect(resolvePlayableSteps(page, (t) => t !== 'c').map((x) => x.id)).toEqual(['a']);
});

it('keeps a drawer step when the previous step opens it', () => {
  const page = { enabled: true, showPanel: true, steps: [s('grid', { actions: [{ at: { word: 'open' }, do: 'openDrawer', selector: '#x' }] }), s('drawer')] };
  expect(resolvePlayableSteps(page, (t) => t === 'grid').map((x) => x.id)).toEqual(['grid', 'drawer']);
});

it('resolvePlayableSteps returns [] for a missing page', () => {
  expect(resolvePlayableSteps(undefined, () => true)).toEqual([]);
});

it('start on disabled page returns reason disabled', () => {
  useTourConfig.getState().editDraft((d) => { d.pages['/rooms'].enabled = false; });
  useTourConfig.getState().save();
  mountTargets('search');
  expect(useTourRuntime.getState().start('/rooms')).toEqual({ started: false, reason: 'disabled' });
  expect(useTourRuntime.getState().active).toBe(false);
});

it('start with no targets on screen returns reason empty', () => {
  expect(useTourRuntime.getState().start('/rooms')).toEqual({ started: false, reason: 'empty' });
});

it('start on unknown route returns disabled', () => {
  expect(useTourRuntime.getState().start('/nowhere').started).toBe(false);
});

it('start while active stops first (stop hooks run once)', () => {
  mountTargets('search', 'filter-chips');
  const hook = vi.fn();
  const off = useTourRuntime.getState().registerStopHook(hook);
  useTourRuntime.getState().start('/rooms');
  useTourRuntime.getState().start('/rooms');
  expect(hook).toHaveBeenCalledTimes(1);
  expect(useTourRuntime.getState().active).toBe(true);
  off();
});

it('stop runs hooks and resets session', () => {
  mountTargets('search');
  const hook = vi.fn();
  const off = useTourRuntime.getState().registerStopHook(hook);
  useTourRuntime.getState().start('/rooms');
  useTourRuntime.getState().stop();
  expect(hook).toHaveBeenCalledTimes(1);
  expect(useTourRuntime.getState()).toMatchObject({ active: false, index: 0, steps: [] });
  useTourRuntime.getState().stop();
  expect(hook).toHaveBeenCalledTimes(1);
  off();
});

it('next advances and stops after the last step; prev clamps at 0', () => {
  mountTargets('search', 'filter-chips');
  useTourRuntime.getState().start('/rooms');
  useTourRuntime.getState().prev();
  expect(useTourRuntime.getState().index).toBe(0);
  useTourRuntime.getState().next();
  expect(useTourRuntime.getState().index).toBe(1);
  useTourRuntime.getState().next();
  expect(useTourRuntime.getState().active).toBe(false);
});

it('source draft uses draft steps', () => {
  mountTargets('search');
  useTourConfig.getState().editDraft((d) => { d.pages['/rooms'].steps[0].title = 'Draft title'; });
  useTourRuntime.getState().start('/rooms', 'draft');
  expect(useTourRuntime.getState().steps[0].title).toBe('Draft title');
  useTourRuntime.getState().stop();
  useTourRuntime.getState().start('/rooms');
  expect(useTourRuntime.getState().steps[0].title).not.toBe('Draft title');
});

it('toggleForRoute stops an active tour', () => {
  mountTargets('search');
  useTourRuntime.getState().toggleForRoute('/rooms');
  expect(useTourRuntime.getState().active).toBe(true);
  useTourRuntime.getState().toggleForRoute('/rooms');
  expect(useTourRuntime.getState().active).toBe(false);
});
