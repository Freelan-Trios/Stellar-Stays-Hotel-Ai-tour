import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import StudioPage from './StudioPage';
import { useTourConfig } from '../tour/configStore';
import { useTourRuntime } from '../tour/runtimeStore';

vi.mock('../tour/speech', async (orig) => {
  const m = await orig<typeof import('../tour/speech')>();
  return { ...m, listVoices: async () => [], webSpeechEngine: () => ({ supported: false, speak() {}, pause() {}, resume() {}, cancel() {} }) };
});

function mount() {
  const router = createMemoryRouter(
    [
      { path: '/settings/tour-studio', element: <StudioPage /> },
      { path: '/rooms', element: <div data-tour="search">rooms page</div> },
    ],
    { initialEntries: ['/settings/tour-studio'] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

beforeEach(() => {
  act(() => useTourConfig.getState().resetToDefaults());
  useTourRuntime.getState().stop();
});

it('switching modes updates aria-selected', async () => {
  mount();
  await userEvent.click(screen.getByRole('tab', { name: /voice/i }));
  expect(screen.getByRole('tab', { name: /voice/i })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByRole('tab', { name: /avatars/i })).toHaveAttribute('aria-selected', 'false');
});

it('arrow keys move between modes', async () => {
  mount();
  screen.getByRole('tab', { name: /avatars/i }).focus();
  await userEvent.keyboard('{ArrowRight}');
  expect(screen.getByRole('tab', { name: /gestures/i })).toHaveAttribute('aria-selected', 'true');
});

it('nameplate edits draft and marks dirty', async () => {
  mount();
  await userEvent.click(screen.getByRole('button', { name: /edit guide name/i }));
  const input = screen.getByRole('textbox', { name: /guide name/i });
  await userEvent.clear(input);
  await userEvent.type(input, 'Zara{Enter}');
  expect(useTourConfig.getState().draft.guide.name).toBe('Zara');
  expect(useTourConfig.getState().dirty).toBe(true);
  expect(useTourConfig.getState().saved.guide.name).toBe('Nova');
});

it('Escape cancels the nameplate edit', async () => {
  mount();
  await userEvent.click(screen.getByRole('button', { name: /edit guide name/i }));
  await userEvent.type(screen.getByRole('textbox', { name: /guide name/i }), 'xyz{Escape}');
  expect(useTourConfig.getState().draft.guide.name).toBe('Nova');
});

it('Test Tour starts the tour from draft on the chosen route', async () => {
  const spy = vi.spyOn(useTourRuntime.getState(), 'start');
  const router = mount();
  act(() => useTourConfig.getState().editDraft((d) => { d.guide.name = 'Draftie'; }));
  await userEvent.click(screen.getByRole('button', { name: /^test tour/i }));
  await waitFor(() => expect(spy).toHaveBeenCalledWith('/rooms', 'draft'), { timeout: 3000 });
  expect(router.state.location.pathname).toBe('/rooms');
  expect(useTourConfig.getState().draft.guide.name).toBe('Draftie');
  spy.mockRestore();
});

it('playback Save commits draft', async () => {
  mount();
  act(() => useTourConfig.getState().editDraft((d) => { d.guide.name = 'Saved-Name'; }));
  await userEvent.click(screen.getByRole('button', { name: /playback/i }));
  await userEvent.click(screen.getByRole('button', { name: /^save$/i }));
  expect(useTourConfig.getState().saved.guide.name).toBe('Saved-Name');
  expect(useTourConfig.getState().dirty).toBe(false);
});

it('leaving with unsaved changes asks first; Stay keeps you here', async () => {
  const router = mount();
  act(() => useTourConfig.getState().editDraft((d) => { d.guide.name = 'Unsaved'; }));
  await act(() => router.navigate('/rooms'));
  expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /stay/i }));
  expect(router.state.location.pathname).toBe('/settings/tour-studio');
});
