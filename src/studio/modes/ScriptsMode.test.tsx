import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScriptsMode } from './ScriptsMode';
import { useTourConfig } from '../../tour/configStore';
import { defaultConfig } from '../../tour/defaultConfig';

vi.mock('../../tour/speech', async (orig) => {
  const m = await orig<typeof import('../../tour/speech')>();
  return { ...m, listVoices: async () => [], webSpeechEngine: () => ({ supported: false, speak() {}, pause() {}, resume() {}, cancel() {} }) };
});

beforeEach(() => act(() => useTourConfig.getState().resetToDefaults()));

it('editing a script updates draft and shows unsaved indicator', async () => {
  render(<ScriptsMode />);
  await userEvent.click(screen.getByRole('button', { name: /^rooms$/i }));
  await userEvent.click(screen.getByRole('button', { name: /^edit filter by ring/i }));
  const ta = screen.getByRole('textbox', { name: /script/i });
  await userEvent.clear(ta);
  await userEvent.type(ta, 'Brand new words.');
  const step = useTourConfig.getState().draft.pages['/rooms'].steps.find((s) => s.id === 'filter-chips')!;
  expect(step.script).toBe('Brand new words.');
  expect(screen.getByText(/unsaved changes/i)).toBeInTheDocument();
});

it('import of invalid file shows error and keeps draft', async () => {
  render(<ScriptsMode />);
  const before = useTourConfig.getState().draft;
  const file = new File(['{bad json'], 'x.json', { type: 'application/json' });
  await act(async () => { fireEvent.change(screen.getByLabelText(/import json/i), { target: { files: [file] } }); });
  expect(await screen.findByRole('alert')).toHaveTextContent(/not valid json/i);
  expect(useTourConfig.getState().draft).toBe(before);
});

it('import of a valid file replaces the draft', async () => {
  render(<ScriptsMode />);
  const c = structuredClone(defaultConfig);
  c.guide.name = 'FromFile';
  const file = new File([JSON.stringify(c)], 'x.json', { type: 'application/json' });
  await act(async () => { fireEvent.change(screen.getByLabelText(/import json/i), { target: { files: [file] } }); });
  await vi.waitFor(() => expect(useTourConfig.getState().draft.guide.name).toBe('FromFile'));
});

it('toggling a section off sets enabled=false in draft', async () => {
  render(<ScriptsMode />);
  await userEvent.click(screen.getByRole('button', { name: /^rooms$/i }));
  await userEvent.click(screen.getByRole('switch', { name: /enable section filter by ring/i }));
  expect(useTourConfig.getState().draft.pages['/rooms'].steps.find((s) => s.id === 'filter-chips')!.enabled).toBe(false);
});

it('toggling a page off and Save commits it', async () => {
  render(<ScriptsMode />);
  await userEvent.click(screen.getByRole('switch', { name: /enable tour on rooms/i }));
  await userEvent.click(screen.getByRole('button', { name: /^save changes$/i }));
  expect(useTourConfig.getState().saved.pages['/rooms'].enabled).toBe(false);
});

it('move down reorders sections', async () => {
  render(<ScriptsMode />);
  await userEvent.click(screen.getByRole('button', { name: /^rooms$/i }));
  const first = useTourConfig.getState().draft.pages['/rooms'].steps[0].id;
  await userEvent.click(screen.getAllByRole('button', { name: /move .* down/i })[0]);
  expect(useTourConfig.getState().draft.pages['/rooms'].steps[1].id).toBe(first);
});
