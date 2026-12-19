import { useTourConfig } from './configStore';
import { defaultConfig } from './defaultConfig';

beforeEach(() => useTourConfig.getState().resetToDefaults());

it('editDraft sets dirty without touching saved; save commits', () => {
  useTourConfig.getState().editDraft((d) => { d.guide.name = 'Zed'; });
  expect(useTourConfig.getState().dirty).toBe(true);
  expect(useTourConfig.getState().saved.guide.name).not.toBe('Zed');
  useTourConfig.getState().save();
  expect(useTourConfig.getState().saved.guide.name).toBe('Zed');
  expect(useTourConfig.getState().dirty).toBe(false);
});
it('failed import leaves config unchanged', () => {
  const before = useTourConfig.getState().draft;
  expect(useTourConfig.getState().importText('garbage').ok).toBe(false);
  expect(useTourConfig.getState().draft).toBe(before);
});
it('successful import replaces draft and marks dirty', () => {
  const c = structuredClone(defaultConfig);
  c.guide.name = 'Imported';
  expect(useTourConfig.getState().importText(JSON.stringify(c)).ok).toBe(true);
  expect(useTourConfig.getState().draft.guide.name).toBe('Imported');
  expect(useTourConfig.getState().dirty).toBe(true);
});
it('setPlayback updates saved and draft without dirty', () => {
  useTourConfig.getState().setPlayback({ panelVisible: false });
  const s = useTourConfig.getState();
  expect(s.saved.playback.panelVisible).toBe(false);
  expect(s.draft.playback.panelVisible).toBe(false);
  expect(s.dirty).toBe(false);
});
it('moveStep reorders within a page', () => {
  const ids = useTourConfig.getState().draft.pages['/rooms'].steps.map((s) => s.id);
  useTourConfig.getState().moveStep('/rooms', 0, 1);
  const after = useTourConfig.getState().draft.pages['/rooms'].steps.map((s) => s.id);
  expect(after[0]).toBe(ids[1]);
  expect(after[1]).toBe(ids[0]);
});
it('discardDraft restores saved', () => {
  useTourConfig.getState().editDraft((d) => { d.guide.name = 'Tmp'; });
  useTourConfig.getState().discardDraft();
  expect(useTourConfig.getState().draft.guide.name).toBe(useTourConfig.getState().saved.guide.name);
  expect(useTourConfig.getState().dirty).toBe(false);
});
it('resetPage restores one page in the draft', () => {
  useTourConfig.getState().editDraft((d) => { d.pages['/rooms'].steps[0].title = 'X'; });
  useTourConfig.getState().resetPage('/rooms');
  expect(useTourConfig.getState().draft.pages['/rooms'].steps[0].title).toBe(defaultConfig.pages['/rooms'].steps[0].title);
});
